-- RoarStars admin panel (roarstars.com/admin/, 29 Dec 2026). Hub's Supabase, naibamqexcqnqhbbqafa.
-- Only adds: one table and four functions. Safe to run more than once. To take it all out:
--   drop function shop_orders(), shop_licences(), shop_visits(int), shop_free_macs(uuid); drop table shop_settings;

-- What the panel changes on the site. The Worker `roarstars` reads it with the public key, so nothing private goes in here.
create table if not exists public.shop_settings (
  key text primary key check (key in ('theme', 'notice', 'products')),
  value jsonb not null check (pg_column_size(value) < 20000),
  updated_at timestamptz not null default now(),
  constraint shop_theme check (key <> 'theme' or value in ('"classic"'::jsonb, '"store"'::jsonb))
);
alter table public.shop_settings enable row level security;
revoke all on public.shop_settings from anon, authenticated;
grant select on public.shop_settings to anon, authenticated;
grant insert, update on public.shop_settings to authenticated;
drop policy if exists shop_settings_read on public.shop_settings;
create policy shop_settings_read on public.shop_settings for select to anon, authenticated using (true);
drop policy if exists shop_settings_add on public.shop_settings;
create policy shop_settings_add on public.shop_settings for insert to authenticated with check ((select public.is_admin()));
drop policy if exists shop_settings_change on public.shop_settings;
create policy shop_settings_change on public.shop_settings for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- orders, refunds and subscriptions, from Paddle's own events. studio_sales() gives the sums; this adds the customer, the invoice and the VAT.
create or replace function public.shop_orders() returns jsonb
language plpgsql stable security definer set search_path to '' as $$
begin
  if not public.is_admin() then raise exception 'not allowed' using errcode = '42501'; end if;
  return (
    with ev as (
      select event_type as type, payload -> 'data' as d, coalesce((payload ->> 'occurred_at')::timestamptz, received_at) as at
      from public.store_events where env = 'live'
    ), tx as (
      select distinct on (d ->> 'id') d ->> 'id' as id, coalesce((d ->> 'billed_at')::timestamptz, at) as at,
        d ->> 'customer_id' as customer, d ->> 'subscription_id' as sub, d ->> 'invoice_number' as invoice, d ->> 'origin' as origin,
        d ->> 'discount_id' as discount_id, d #>> '{details,totals,currency_code}' as currency,
        (d #>> '{details,totals,subtotal}')::numeric - coalesce((d #>> '{details,totals,discount}')::numeric, 0) as net,
        (d #>> '{details,totals,tax}')::numeric as tax, (d #>> '{details,totals,total}')::numeric as total,
        (d #>> '{details,totals,fee}')::numeric as fee, (d #>> '{details,totals,earnings}')::numeric as earned,
        d #>> '{details,line_items,0,product,name}' as product, d #>> '{items,0,price,name}' as price
      from ev where type = 'transaction.completed' order by d ->> 'id', at desc
    ), adj as (
      select distinct on (d ->> 'id') d ->> 'id' as id, at, d ->> 'action' as action, d ->> 'status' as status,
        d ->> 'transaction_id' as tx, d #>> '{totals,currency_code}' as currency,
        (d #>> '{totals,subtotal}')::numeric as net, (d #>> '{totals,total}')::numeric as total
      from ev where type like 'adjustment.%' order by d ->> 'id', at desc
    ), sub as (
      select distinct on (d ->> 'id') d ->> 'id' as id, d ->> 'customer_id' as customer, d ->> 'status' as status,
        d #>> '{items,0,product,name}' as product, (d #>> '{items,0,price,unit_price,amount}')::numeric * coalesce((d #>> '{items,0,quantity}')::numeric, 1) as amount,
        d #>> '{items,0,price,unit_price,currency_code}' as currency, d #>> '{billing_cycle,interval}' as every,
        d ->> 'started_at' as started, d ->> 'next_billed_at' as next, d ->> 'canceled_at' as ended, d #>> '{scheduled_change,action}' as change
      from ev where type like 'subscription.%' order by d ->> 'id', at desc, (type in ('subscription.canceled', 'subscription.updated')) desc
    )
    select jsonb_build_object(
      'orders', (select coalesce(jsonb_agg(to_jsonb(tx) order by at desc), '[]'::jsonb) from tx),
      'refunds', (select coalesce(jsonb_agg(to_jsonb(adj) order by at desc), '[]'::jsonb) from adj),
      'subs', (select coalesce(jsonb_agg(to_jsonb(sub) order by started desc), '[]'::jsonb) from sub),
      'last', (select max(at) from ev))
  );
end $$;

-- EditPanel's licence keys and the Macs that use them
create or replace function public.shop_licences() returns jsonb
language plpgsql stable security definer set search_path to '' as $$
begin
  if not public.is_admin() then raise exception 'not allowed' using errcode = '42501'; end if;
  return (select coalesce(jsonb_agg(to_jsonb(x) order by x.created_at desc), '[]'::jsonb) from (
    select l.id, l.license_key as key, l.product, l.status, l.max_devices as max, l.email, l.customer_id as customer, l.transaction_id as tx,
      l.subscription_status as sub_status, l.note, l.created_at, l.emailed_at,
      (select coalesce(jsonb_agg(jsonb_build_object('name', a.device_name, 'seen', a.last_seen) order by a.created_at), '[]'::jsonb)
        from public.store_activations a where a.license_id = l.id) as macs
    from public.store_licenses l where l.env = 'live') x);
end $$;

-- a customer changed computers: every Mac of the licence is let go, the key stays and can be used again
create or replace function public.shop_free_macs(p_licence uuid) returns int
language plpgsql security definer set search_path to '' as $$
declare n int;
begin
  if not public.is_admin() then raise exception 'not allowed' using errcode = '42501'; end if;
  delete from public.store_activations where license_id = p_licence;
  get diagnostics n = row_count;
  return n;
end $$;

-- visitors of roarstars.com by day (Athens), and the pages they open
create or replace function public.shop_visits(p_days int default 30) returns jsonb
language plpgsql stable security definer set search_path to '' as $$
declare since timestamptz := (((now() at time zone 'Europe/Athens')::date - (least(greatest(p_days, 1), 366) - 1))::timestamp) at time zone 'Europe/Athens';
begin
  if not public.is_admin() then raise exception 'not allowed' using errcode = '42501'; end if;
  return (with v as (
      select (at at time zone 'Europe/Athens')::date as day, substr(path, length('@roarstars.com') + 1) as path, visitor
      from public.site_events where kind = 'view' and path like '@roarstars.com/%' and at >= since)
    select jsonb_build_object(
      'days', (select coalesce(jsonb_agg(to_jsonb(x) order by x.day), '[]'::jsonb) from (select day, count(*) as views, count(distinct visitor) as people from v group by day) x),
      'pages', (select coalesce(jsonb_agg(to_jsonb(x)), '[]'::jsonb) from (select path, count(*) as views from v group by path order by 2 desc, 1 limit 8) x)));
end $$;

revoke all on function public.shop_orders(), public.shop_licences(), public.shop_free_macs(uuid), public.shop_visits(int) from public, anon;
grant execute on function public.shop_orders(), public.shop_licences(), public.shop_free_macs(uuid), public.shop_visits(int) to authenticated;
