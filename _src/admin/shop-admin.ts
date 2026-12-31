// RoarStars admin panel (Supabase Edge Function "shop-admin", hub's project, 29 Dec 2026). What needs Paddle's or Resend's key.
// Only for an administrator of the hub: every call asks is_admin() with the caller's own sign-in, second step included.
//   {action:'customers', ids}                       -> email and name of Paddle customers (read only)
//   {action:'discounts'}                            -> coupons in Paddle
//   {action:'discount_add', code, percent, months, limit, until, text} -> a new coupon
//   {action:'discount_off', id}                     -> archives a coupon: nobody can use it any more
//   {action:'resend', licence}                      -> emails the same licence key again to its buyer
// No refunds and no prices here: those are done in Paddle.
// deno-lint-ignore-file no-explicit-any
import { createClient } from 'npm:@supabase/supabase-js@2'

const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'content-type, apikey, authorization', 'Access-Control-Allow-Methods': 'POST, OPTIONS' }
const json = (b: any, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } })
const URL_ = Deno.env.get('SUPABASE_URL')!
const db = createClient(URL_, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } })

async function admin(auth: string) {
  if (!/^Bearer [\w-]+\.[\w-]+\.[\w-]+$/.test(auth)) return false
  const r = await fetch(`${URL_}/rest/v1/rpc/is_admin`, { method: 'POST', headers: { apikey: Deno.env.get('SUPABASE_ANON_KEY')!, Authorization: auth, 'Content-Type': 'application/json' }, body: '{}' })
  return r.ok && (await r.json()) === true
}
async function paddle(path: string, method = 'GET', body?: any) {
  const key = (Deno.env.get('PADDLE_API_KEY_LIVE') || '').trim()
  try {
    const r = await fetch('https://api.paddle.com' + path, { method, signal: AbortSignal.timeout(12000), headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined })
    const j: any = await r.json().catch(() => ({}))
    if (r.ok) return { ok: true, data: j.data }
    console.log('paddle', method, path.split('?')[0], r.status, j?.error?.code)
    return { ok: false, code: r.status === 403 || r.status === 401 ? 'no_permission' : String(j?.error?.code || r.status), detail: String(j?.error?.errors?.[0]?.message || j?.error?.detail || '').slice(0, 200) }
  } catch (e) { console.log('paddle', path.split('?')[0], String(e)); return { ok: false, code: 'unreachable' } }
}
const coupon = (d: any) => ({ id: d.id, code: d.code, text: d.description, type: d.type, amount: d.amount, currency: d.currency_code, status: d.status, used: d.times_used, limit: d.usage_limit, until: d.expires_at, recur: d.recur, months: d.maximum_recurring_intervals })

const COMPANY = 'MAD LIONS LTD · 22 Vasil Mechkuevski Street, 2700 Blagoevgrad, Bulgaria'
async function resend(id: string) {
  const { data: l } = await db.from('store_licenses').select('id,license_key,product,email,status,env').eq('id', id).maybeSingle()
  if (!l || l.env !== 'live') return json({ error: 'not_found' }, 404)
  if (l.status !== 'active') return json({ error: 'not_active' }, 409)
  if (!l.email) return json({ error: 'no_email' }, 409)
  const dl = `${URL_}/functions/v1/store-license?action=download&key=${encodeURIComponent(l.license_key)}`
  const name = ({ 'roarfx-editing': 'EditPanel', 'roarfx-zoom': 'RoarZoom', 'roarfx-grid': 'RoarGrid', 'roarfilm': 'RoarFilm' } as Record<string, string>)[l.product] || 'RoarStars'
  const line = `Here is your ${name} licence key again. It is the same key, and it works on up to 2 Macs.`
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST', headers: { Authorization: `Bearer ${Deno.env.get('RESEND_API_KEY')}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: Deno.env.get('RESEND_FROM') || 'RoarStars <noreply@themadlions.com>', to: [l.email], reply_to: 'support@roarstars.com', subject: `Your ${name} licence`,
      text: `${line}\n\nLicence key: ${l.license_key}\nDownload: ${dl}\n\nQuestions: support@roarstars.com\n${COMPANY}`,
      html: `<!doctype html><html><body style="margin:0;background:#0f0f0f;font-family:Jost,Helvetica,Arial,sans-serif;color:#f2f0ec"><table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 16px"><tr><td align="center"><table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#171717;border-radius:24px;padding:36px 28px;text-align:center"><tr><td style="font-size:26px;font-weight:700">${name.toUpperCase()}</td></tr><tr><td style="color:#b3b0a8;font-size:15px;line-height:1.6;padding:12px 0 22px">${line}</td></tr><tr><td style="font-family:Menlo,monospace;font-size:19px;letter-spacing:1px;background:#0f0f0f;border-radius:14px;padding:16px">${l.license_key}</td></tr><tr><td style="padding:26px 0 8px"><a href="${dl}" style="display:inline-block;background:#e1ae58;color:#120e07;text-decoration:none;font-weight:700;border-radius:999px;padding:13px 28px">Download for Mac</a></td></tr><tr><td style="color:#8a877f;font-size:12px;line-height:1.7;padding-top:22px">Questions: support@roarstars.com<br>${COMPANY}</td></tr></table></td></tr></table></body></html>` }),
  })
  if (!r.ok) { console.log('resend', r.status); return json({ error: 'mail_failed' }, 502) }
  await db.from('store_licenses').update({ emailed_at: new Date().toISOString() }).eq('id', l.id)
  return json({ ok: true, to: l.email })
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS })
  if (req.method !== 'POST') return json({ error: 'post_only' }, 405)
  if (!await admin(req.headers.get('Authorization') || '')) return json({ error: 'not_allowed' }, 403)
  let b: any
  try { b = await req.json() } catch { return json({ error: 'bad_request' }, 400) }
  const from = (r: any, f: (d: any) => any) => r.ok ? json(f(r.data)) : json({ error: r.code, detail: r.detail }, 502)

  if (b.action === 'customers') {
    const ids = [...new Set((Array.isArray(b.ids) ? b.ids : []).filter((x: any) => /^ctm_[a-z0-9]{10,40}$/.test(x)))].slice(0, 100)
    if (!ids.length) return json({ customers: [] })
    return from(await paddle(`/customers?per_page=100&status=active,archived&id=${ids.join(',')}`), (d) => ({ customers: d.map((c: any) => ({ id: c.id, email: c.email, name: c.name })) }))
  }
  if (b.action === 'discounts') return from(await paddle('/discounts?per_page=100&status=active,archived'), (d) => ({ discounts: d.map(coupon) }))
  if (b.action === 'discount_add') {
    const code = String(b.code || '').toUpperCase(), percent = Number(b.percent), months = Number(b.months || 0), limit = Number(b.limit || 0), until = b.until ? Date.parse(b.until) : 0
    if (!/^[A-Z0-9]{3,32}$/.test(code) || !Number.isInteger(percent) || percent < 1 || percent > 90 || !Number.isInteger(months) || months < 0 || months > 36
      || !Number.isInteger(limit) || limit < 0 || limit > 100000 || Number.isNaN(until) || (until && until < Date.now())) return json({ error: 'bad_coupon' }, 400)
    return from(await paddle('/discounts', 'POST', { type: 'percentage', amount: String(percent), code, enabled_for_checkout: true, description: String(b.text || code).slice(0, 200),
      recur: months > 1, ...(months > 1 ? { maximum_recurring_intervals: months } : {}), ...(limit ? { usage_limit: limit } : {}), ...(until ? { expires_at: new Date(until).toISOString() } : {}) }), (d) => ({ discount: coupon(d) }))
  }
  if (b.action === 'discount_off') {
    if (!/^dsc_[a-z0-9]{10,40}$/.test(String(b.id))) return json({ error: 'bad_request' }, 400)
    return from(await paddle(`/discounts/${b.id}`, 'PATCH', { status: 'archived' }), (d) => ({ discount: coupon(d) }))
  }
  if (b.action === 'resend') {
    if (!/^[0-9a-f-]{36}$/.test(String(b.licence))) return json({ error: 'bad_request' }, 400)
    return resend(b.licence)
  }
  return json({ error: 'unknown_action' }, 400)
})
