// The panel of the shop (/admin/). The sign-in is the hub's; who may see what is decided by the database (is_admin), not here.
(() => {
  const DB = 'https://naibamqexcqnqhbbqafa.supabase.co', KEY = 'sb_publishable_o1OB_ohozPq1Xr2jg2ZSHA_3GsusXFL', PADDLE = 'https://vendors.paddle.com/';
  const $ = (id) => document.getElementById(id), CAT = JSON.parse($('catalog').textContent), of = (k) => CAT.find((p) => p.k === k) || {};
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const money = (n, c = 'EUR') => new Intl.NumberFormat('el-GR', { style: 'currency', currency: c || 'EUR' }).format((Number(n) || 0) / 100);
  const day = (d) => d ? new Date(d).toLocaleDateString('el-GR', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Europe/Athens' }) : '';
  const time = (d) => d ? new Date(d).toLocaleString('el-GR', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Athens' }) : '';
  const toast = (t) => { const e = $('toast'); e.textContent = t; if (e.matches(':popover-open')) e.hidePopover(); e.showPopover(); clearTimeout(toast.t); toast.t = setTimeout(() => e.hidePopover(), 3500); };

  /* the session */
  let ses = null, half = null;
  try { ses = JSON.parse(localStorage.getItem('rs_admin') || 'null'); } catch (e) {}
  const save = (s) => { ses = s; try { s ? localStorage.setItem('rs_admin', JSON.stringify(s)) : localStorage.removeItem('rs_admin'); } catch (e) {} };
  const door = () => { $('app').hidden = true; $('door').hidden = false; $('login').hidden = false; $('code').hidden = true; if ($('sheet').open) $('sheet').close(); $('main').replaceChildren(); };
  const from = (j) => ({ access: j.access_token, refresh: j.refresh_token, until: Date.now() + (j.expires_in || 3600) * 1000 - 60000 });
  const post = async (path, body, bearer) => {
    const r = await fetch(`${DB}/${path}`, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json', ...(bearer ? { Authorization: `Bearer ${bearer}` } : {}) }, body: JSON.stringify(body) });
    return [r, await r.json().catch(() => ({}))];
  };
  let renewing = null;
  const token = async () => {
    if (!ses) throw new Error('out');
    if (Date.now() > ses.until) await (renewing ||= (async () => {
      const [r, j] = await post('auth/v1/token?grant_type=refresh_token', { refresh_token: ses.refresh });
      if (r.ok) save(from(j)); else if (r.status < 500 && r.status !== 429) { save(null); door(); throw new Error('Η σύνδεση έληξε. Μπες ξανά.'); } else throw new Error('Η βάση δεν απαντά. Δοκίμασε σε λίγο.');
    })().finally(() => { renewing = null; }));
    return ses.access;
  };
  const call = async (path, body, method = 'POST', extra = {}) => {
    const r = await fetch(`${DB}/${path}`, { method, headers: { apikey: KEY, Authorization: `Bearer ${await token()}`, 'Content-Type': 'application/json', ...extra }, body: body === undefined ? undefined : JSON.stringify(body) });
    const j = await r.json().catch(() => null);
    if (r.status === 401) { save(null); door(); throw new Error('Η σύνδεση έληξε. Μπες ξανά.'); }
    if (!r.ok) { const e = new Error((j && (j.detail || j.error || j.message)) || `Σφάλμα ${r.status}`); e.code = j && j.error; throw e; }
    return j;
  };
  const rpc = (n, b = {}) => call(`rest/v1/rpc/${n}`, b), fn = (b) => call('functions/v1/shop-admin', b);
  const WORDS = { no_permission: 'Το κλειδί του Paddle δεν έχει άδεια για αυτό.', unreachable: 'Το Paddle δεν απαντά αυτή τη στιγμή.', no_email: 'Η άδεια δεν έχει email.', not_active: 'Η άδεια δεν είναι ενεργή.', mail_failed: 'Το email δεν στάλθηκε.', bad_coupon: 'Κάτι δεν είναι σωστό στο κουπόνι.' };
  const why = (e) => WORDS[e.code] || e.message;

  const enter = async (s) => {
    save(s);
    let ok = false; try { ok = await rpc('is_admin'); } catch (e) { save(null); throw e; }
    if (ok !== true) { save(null); throw new Error('Αυτός ο λογαριασμός δεν είναι διαχειριστής.'); }
    start();
  };
  const form = (f, run) => f.addEventListener('submit', async (e) => {
    e.preventDefault(); const b = f.querySelector('.b.g'), m = f.querySelector('.err'); if (b.disabled) return;
    b.disabled = true; m.textContent = ''; try { await run(f.elements); } catch (x) { m.textContent = why(x); } finally { b.disabled = false; }
  });
  form($('login'), async (f) => {
    const [r, j] = await post('auth/v1/token?grant_type=password', { email: f.email.value.trim(), password: f.password.value });
    if (!r.ok) throw new Error(r.status === 400 ? 'Λάθος email ή κωδικός.' : 'Δεν έγινε η είσοδος. Δοκίμασε σε λίγο.');
    f.password.value = '';
    const t = ((j.user && j.user.factors) || []).find((x) => x.status === 'verified' && x.factor_type === 'totp');
    if (!t) return enter(from(j));
    half = { access: j.access_token, factor: t.id }; $('login').hidden = true; $('code').hidden = false; $('code').elements.code.focus();
  });
  form($('code'), async (f) => {
    const p = `auth/v1/factors/${half.factor}/`, [a, c] = await post(p + 'challenge', {}, half.access);
    if (!a.ok) throw new Error('Δεν έγινε ο έλεγχος. Δοκίμασε ξανά.');
    const [r, j] = await post(p + 'verify', { challenge_id: c.id, code: f.code.value.replace(/\D/g, '') }, half.access); f.code.value = '';
    if (!r.ok) throw new Error('Ο κωδικός δεν είναι σωστός. Περίμενε τον επόμενο.');
    half = null; await enter(from(j));
  });
  $('back').onclick = () => { half = null; door(); };
  $('out').onclick = async () => { try { await post('auth/v1/logout?scope=local', {}, ses.access); } catch (e) {} save(null); data = null; door(); };

  /* what is read, once per opening of the panel */
  let data = null, tab = 'home', find = '', filter = 'all';
  const load = async () => {
    const [o, lic, vis, set] = await Promise.all([rpc('shop_orders'), rpc('shop_licences'), rpc('shop_visits', { p_days: 30 }), call('rest/v1/shop_settings?select=key,value', undefined, 'GET')]);
    const d = { ...o, lic, vis, set: Object.fromEntries(set.map((x) => [x.key, x.value])), who: {}, whoErr: '' };
    lic.forEach((l) => { if (l.customer && l.email) d.who[l.customer] = { email: l.email }; });
    const ids = [...new Set([...d.orders, ...d.subs].map((x) => x.customer).filter(Boolean))];
    try { for (let i = 0; i < ids.length; i += 100) (await fn({ action: 'customers', ids: ids.slice(i, i + 100) })).customers.forEach((c) => { d.who[c.id] = c; }); } catch (e) { d.whoErr = why(e); }
    d.orders.forEach((x) => {
      const rs = d.refunds.filter((r) => r.tx === x.id && ['refund', 'chargeback'].includes(r.action) && r.status === 'approved');
      x.back = Math.min(x.net, rs.reduce((s, r) => s + Math.abs(Number(r.net) || 0), 0));
      x.wait = d.refunds.some((r) => r.tx === x.id && r.status === 'pending_approval');
      x.state = rs.some((r) => r.action === 'chargeback') ? ['Αμφισβήτηση', 'bad'] : x.back && x.back >= x.net ? ['Επιστροφή χρημάτων', 'bad'] : x.back ? ['Μερική επιστροφή', 'bad'] : x.wait ? ['Επιστροφή σε εξέταση', 'gold'] : ['Πληρώθηκε', 'good'];
    });
    data = d;
  };
  const plugOf = (l) => ({ 'roarfx-editing': 'EditPanel', 'roarfx-zoom': 'RoarZoom', roarfilm: 'RoarFilm' })[l.product] || l.product;
  const mailOf = (id) => (data.who[id] || {}).email || 'Χωρίς email', nameOf = (id) => (data.who[id] || {}).name || '';
  const SUB = { active: ['Ενεργή', 'good'], trialing: ['Δοκιμαστική', 'good'], past_due: ['Δεν πέρασε η κάρτα', 'bad'], paused: ['Σε παύση', 'gold'], canceled: ['Ακυρώθηκε', ''] }, LIC = { active: ['Ενεργή', 'good'], ended: ['Έληξε', ''], revoked: ['Ανακλήθηκε', 'bad'] };
  const tag = ([t, c] = ['', '']) => `<span class="tag ${c}">${esc(t)}</span>`;
  const EVERY = { month: 'τον μήνα', year: 'τον χρόνο' };
  const EUR = (xs, f) => { const by = {}; xs.forEach((x) => { by[x.currency || 'EUR'] = (by[x.currency || 'EUR'] || 0) + f(x); }); return Object.entries(by).map(([c, n]) => money(n, c)).join(' + ') || money(0); };
  const none = (t) => `<p class="say">${t}</p>`;
  const orderRow = (x) => `<button class="it" data-order="${esc(x.id)}"><span>${esc(x.product)}</span><span class="r">${money(x.net, x.currency)}</span><small>${esc(mailOf(x.customer))}<br>${day(x.at)}</small>${tag(x.state)}</button>`;

  const PAGES = {
    home: ['Αρχική', 'i-home', () => {
      const month = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Athens', year: 'numeric', month: '2-digit' }), now = month.format(new Date());
      const mine = data.orders.filter((x) => month.format(new Date(x.at)) === now), live = data.subs.filter((s) => ['active', 'trialing', 'past_due'].includes(s.status));
      const days = [...Array(30)].map((_, i) => new Date(Date.now() - (29 - i) * 864e5).toLocaleDateString('en-CA', { timeZone: 'Europe/Athens' })), seen = Object.fromEntries(data.vis.days.map((d) => [d.day, d.people]));
      const top = Math.max(1, ...days.map((d) => seen[d] || 0)), all = days.reduce((s, d) => s + (seen[d] || 0), 0);
      return `<h1>Αρχική</h1><div class="nums"><div><b>${EUR(mine, (x) => x.net - x.back)}</b><span>Πωλήσεις του μήνα, χωρίς ΦΠΑ</span></div><div><b>${mine.length}</b><span>Παραγγελίες του μήνα</span></div><div><b>${live.length}</b><span>Ενεργές συνδρομές</span></div><div><b>${seen[days[29]] || 0}</b><span>Επισκέψεις σήμερα</span></div></div>
<div class="two"><section class="card"><div class="row"><h2>Τελευταίες παραγγελίες</h2><button class="b" data-tab="orders">Όλες</button></div>${data.orders.length ? `<div class="list">${data.orders.slice(0, 4).map(orderRow).join('')}</div>` : none('Καμία παραγγελία ακόμα.')}</section>
<section class="card"><h2>Επισκέψεις, 30 μέρες</h2><div class="bars" role="img" aria-label="${all} επισκέψεις σε 30 μέρες">${days.map((d) => `<i class="${seen[d] ? '' : 'z'}" style="height:${Math.round((seen[d] || 0) / top * 100)}%" title="${day(d)}: ${seen[d] || 0}"></i>`).join('')}</div><p class="say">${all} συνολικά. Η καλύτερη μέρα είχε ${top === 1 && !all ? 0 : top}.</p>${data.vis.pages.length ? `<div class="list">${data.vis.pages.map((p) => `<div><span>${esc(p.path === '/' ? 'Πρώτη σελίδα' : p.path)}</span><span class="r">${p.views}</span></div>`).join('')}</div>` : ''}</section></div>`;
    }],
    orders: ['Παραγγελίες', 'i-orders', () => {
      const q = find.toLowerCase(), ok = (x) => !q || [x.product, x.id, x.invoice, mailOf(x.customer), nameOf(x.customer)].join(' ').toLowerCase().includes(q);
      const subs = filter === 'subs', xs = subs ? data.subs.filter(ok) : data.orders.filter(ok).filter((x) => filter === 'all' || x.back || x.wait);
      return `<h1>Παραγγελίες</h1><input type="search" id="find" aria-label="Αναζήτηση" placeholder="Email, προϊόν ή αριθμός" value="${esc(find)}"><div class="seg">${[['all', 'Όλες'], ['back', 'Επιστροφές'], ['subs', 'Συνδρομές']].map(([k, t]) => `<button data-filter="${k}" aria-pressed="${filter === k}">${t}</button>`).join('')}</div>${data.whoErr ? none(`Τα email δεν ήρθαν από το Paddle: ${esc(data.whoErr)}`) : ''}
<section class="card">${xs.length ? `<div class="list">${subs ? xs.map((s) => `<div><span>${esc(s.product)}</span><span class="r">${money(s.amount, s.currency)} ${EVERY[s.every] || ''}</span><small>${esc(mailOf(s.customer))}<br>${s.ended ? `Τέλος ${day(s.ended)}` : s.change === 'cancel' ? `Σταματά ${day(s.next)}` : s.next ? `Επόμενη χρέωση ${day(s.next)}` : ''}</small>${tag(SUB[s.status] || [s.status, ''])}</div>`).join('') : xs.map(orderRow).join('')}</div>` : none(q ? 'Δεν βρέθηκε κάτι.' : 'Τίποτα εδώ.')}</section>
<div class="acts"><button class="b" id="csv">Κατέβασμα για Excel</button><a class="b" href="${PADDLE}" target="_blank" rel="noopener">Άνοιγμα Paddle</a></div>`;
    }],
    people: ['Πελάτες', 'i-people', () => {
      const by = {}, q = find.toLowerCase(); [...data.orders, ...data.subs, ...data.lic].forEach((x) => { if (x.customer) by[x.customer] ||= x.customer; });
      const xs = Object.keys(by).map((id) => { const o = data.orders.filter((x) => x.customer === id); return { id, o, last: o[0] && o[0].at }; }).filter((c) => !q || (mailOf(c.id) + ' ' + nameOf(c.id)).toLowerCase().includes(q)).sort((a, b) => String(b.last || '').localeCompare(String(a.last || '')));
      return `<h1>Πελάτες</h1><input type="search" id="find" aria-label="Αναζήτηση πελάτη" placeholder="Email ή όνομα" value="${esc(find)}"><section class="card">${xs.length ? `<div class="list">${xs.map((c) => `<button class="it" data-person="${esc(c.id)}"><span>${esc(mailOf(c.id))}</span><span class="r">${EUR(c.o, (x) => x.net - x.back)}</span><small>${esc(nameOf(c.id))}${nameOf(c.id) ? '<br>' : ''}${c.o.length} ${c.o.length === 1 ? 'παραγγελία' : 'παραγγελίες'}</small></button>`).join('')}</div>` : none(q ? 'Δεν βρέθηκε κάτι.' : 'Κανένας πελάτης ακόμα.')}</section>
<section class="card"><h2>Άδειες</h2>${data.lic.length ? `<div class="list">${data.lic.map((l) => `<button class="it" data-lic="${esc(l.id)}"><span>${esc(l.email || 'Χωρίς email')}</span><span class="r">${l.macs.length} από ${l.max} Mac</span><small>${esc(plugOf(l))}, ${day(l.created_at)}</small>${tag(LIC[l.status])}</button>`).join('')}</div>` : none('Καμία άδεια ακόμα.')}</section>`;
    }],
    goods: ['Προϊόντα', 'i-box', () => {
      const P = data.set.products || {};
      return `<h1>Προϊόντα</h1><section class="card"><div class="list">${CAT.map((p) => { const s = P[p.k] || {}; return `<button class="it" data-good="${p.k}"><span>${esc(p.title)}</span><span class="r">${esc(p.price)}</span><small>${esc(s.one || p.one)}</small>${tag(s.hidden ? ['Κρυμμένο', 'bad'] : s.paused ? ['Σε παύση', 'gold'] : p.soon ? ['Έρχεται', ''] : ['Στο site', 'good'])}</button>`; }).join('')}</div></section>
<section class="card" id="coupons"><div class="row"><h2>Κουπόνια</h2><button class="b" id="addCoupon">Νέο κουπόνι</button></div><div id="couponList">${none('Φορτώνει…')}</div></section>`;
    }],
    look: ['Εμφάνιση', 'i-look', () => {
      const now = data.set.theme || 'classic', n = data.set.notice || {};
      const lk = (data.set.products || {})._look || 'dark', LOOKS = [['dark', 'Σκούρο', 'Μαύρο φόντο, για όλους.'], ['light', 'Φωτεινό', 'Λευκό φόντο, για όλους.'], ['auto', 'Αυτόματο', 'Όπως έχει ο επισκέπτης το κινητό ή τον υπολογιστή του.']];
      const one = (k, t, d) => `<div class="theme${now === k ? ' on' : ''}"><div class="mini ${k}" aria-hidden="true"><i></i><i></i><i></i><i class="au"></i></div><div><h2>${t}</h2><p class="say">${d}</p></div><div class="acts">${now === k ? '<span class="b" role="status">Αυτό φαίνεται τώρα</span>' : `<button class="b g" data-theme="${k}">Βάλε αυτό</button>`}<a class="b" href="/?theme=${k}" target="_blank" rel="noopener">Δες το πρώτα</a></div></div>`;
      return `<h1>Εμφάνιση</h1><p class="say">Εσύ βλέπεις την αλλαγή αμέσως, οι επισκέπτες μέσα σε περίπου δύο λεπτά. Το «Δες το πρώτα» το δείχνει μόνο σε σένα.</p><div class="themes">${one('classic', 'Κλασικό', 'Το λιοντάρι και οι μεγάλες κάρτες, το πρώτο θέμα του site.')}${one('store', 'App Store', 'Ίδια χρώματα, στήσιμο σαν το App Store της Apple.')}</div>
<section class="card"><h2>Χρώμα του App Store</h2>${now === 'store' ? '' : '<p class="say">Φαίνεται μόνο όταν είναι ενεργό το θέμα App Store.</p>'}<div class="list">${LOOKS.map(([k, t, d]) => `<div class="lk"><span>${t}<br><small>${d}</small></span><span class="acts">${lk === k ? '<span class="tag good">Ενεργό</span>' : `<button class="b" data-look="${k}">Βάλε αυτό</button>`}</span><a href="/?theme=store&look=${k}" target="_blank" rel="noopener">Δες το πρώτα</a></div>`).join('')}</div></section>
<section class="card"><h2>Ανακοίνωση</h2><p class="say">Μια γραμμή στην κορυφή κάθε σελίδας.</p><form id="notice"><label class="sw"><span>Να φαίνεται στο site</span><input type="checkbox" name="on"${n.on ? ' checked' : ''}></label><label>Κείμενο, στα αγγλικά όπως το site<textarea name="text" maxlength="160">${esc(n.text)}</textarea></label><label>Link, αν θέλεις<input name="link" placeholder="/products/editpanel/" value="${esc(n.link)}"></label><p class="err" role="alert"></p><button class="b g">Αποθήκευση</button></form></section>`;
    }],
  };
  const draw = () => {
    $('nav').innerHTML = Object.entries(PAGES).map(([k, [t, i]]) => `<button data-tab="${k}"${k === tab ? ' aria-current="page"' : ''}><svg class="i" aria-hidden="true"><use href="#${i}"/></svg><span>${t}</span></button>`).join('');
    $('main').innerHTML = PAGES[tab][2]();
    if (tab === 'goods') coupons();
    if (tab === 'look') form($('notice'), async (f) => {
      const v = { on: f.on.checked, text: f.text.value.trim(), link: f.link.value.trim() };
      if (v.on && !v.text) throw new Error('Γράψε πρώτα το κείμενο.');
      if (v.link && !/^(https:\/\/|\/(?!\/))/.test(v.link)) throw new Error('Το link αρχίζει με https:// ή με /');
      await put('notice', v); toast(v.on ? 'Η ανακοίνωση μπήκε στο site.' : 'Αποθηκεύτηκε. Δεν φαίνεται στο site.');
    });
  };
  const go = (t) => { tab = PAGES[t] ? t : 'home'; find = ''; filter = 'all'; history.replaceState(null, '', '#' + tab); draw(); scrollTo(0, 0); };
  const start = async () => {
    $('door').hidden = true; $('app').hidden = false; $('main').innerHTML = none('Φορτώνει…');
    try { await load(); const h = location.hash.slice(1); go(h); } catch (e) { if (ses) $('main').innerHTML = `<section class="card"><h2>Δεν άνοιξε</h2><p>${esc(why(e))}</p><button class="b g" id="again">Ξανά</button></section>`; }
  };
  // a look seen first stays in this browser until it closes: once something is chosen, or the site is opened from here, it must show what everybody sees
  const live = () => ['rs_theme', 'rs_look'].forEach((n) => { document.cookie = `${n}=; Max-Age=0; Path=/; Secure; SameSite=Lax`; });
  document.querySelector('.top a').addEventListener('click', live);
  const put = async (key, value) => {
    const r = await call('rest/v1/shop_settings?on_conflict=key', { key, value, updated_at: new Date().toISOString() }, 'POST', { Prefer: 'resolution=merge-duplicates,return=representation' });
    if (!r || !r.length) throw new Error('Δεν αποθηκεύτηκε.');
    data.set[key] = r[0].value;
    document.cookie = 'rs_fresh=1; Max-Age=600; Path=/; Secure; SameSite=Lax'; // this browser sees the change at once
    if (key !== 'notice') live();
  };

  /* the sheet: one order, one customer, one licence, one product, a new coupon */
  const sheet = (title, html) => { $('in').innerHTML = `<div class="row"><h2>${esc(title)}</h2><button class="b x" data-close aria-label="Κλείσιμο">✕</button></div>${html}`; if (!$('sheet').open) $('sheet').showModal(); $('sheet').scrollTop = 0; };
  const dl = (xs) => `<dl>${xs.filter((x) => x[1]).map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>`;
  const write = (id) => (data.who[id] || {}).email ? `<a class="b" href="mailto:${esc(encodeURIComponent(data.who[id].email).replace('%40', '@'))}">Στείλε email</a>` : '';
  const show = {
    order: (id) => { const x = data.orders.find((o) => o.id === id), c = x.currency; sheet(x.product, dl([['Κατάσταση', tag(x.state)], ['Πελάτης', esc(mailOf(x.customer))], ['Ημερομηνία', time(x.at)], ['Πλάνο', esc(x.price)], ['Τιμή χωρίς ΦΠΑ', money(x.net, c)], ['ΦΠΑ', money(x.tax, c)], ['Πλήρωσε', money(x.total, c)], ['Κράτησε το Paddle', x.fee ? money(x.fee, c) : ''], ['Μένουν σε εμάς', x.earned ? money(x.earned, c) : ''], ['Επιστράφηκαν', x.back ? money(x.back, c) : ''], ['Τιμολόγιο', esc(x.invoice)], ['Αριθμός', `<span class="key">${esc(x.id)}</span>`]]) + `<p class="say">Η επιστροφή χρημάτων γίνεται μέσα στο Paddle, με τον αριθμό της παραγγελίας.</p><div class="acts">${write(x.customer)}<a class="b" href="${PADDLE}" target="_blank" rel="noopener">Άνοιγμα Paddle</a></div>`); },
    person: (id) => { const o = data.orders.filter((x) => x.customer === id), s = data.subs.filter((x) => x.customer === id), l = data.lic.filter((x) => x.customer === id); sheet(mailOf(id), `${nameOf(id) ? `<p>${esc(nameOf(id))}</p>` : ''}<div class="list">${o.map(orderRow).join('')}${s.map((x) => `<div><span>Συνδρομή ${esc(x.product)}</span><span class="r">${money(x.amount, x.currency)}</span><small>Από ${day(x.started)}</small>${tag(SUB[x.status] || [x.status, ''])}</div>`).join('')}${l.map((x) => `<button class="it" data-lic="${esc(x.id)}"><span>Άδεια ${esc(plugOf(x))}</span><span class="r">${x.macs.length} από ${x.max} Mac</span><small>${day(x.created_at)}</small>${tag(LIC[x.status])}</button>`).join('')}</div><div class="acts">${write(id)}</div>`); },
    lic: (id) => { const l = data.lic.find((x) => x.id === id); sheet(`Άδεια ${plugOf(l)}`, dl([['Κατάσταση', tag(LIC[l.status])], ['Πελάτης', esc(l.email || 'Χωρίς email')], ['Κλειδί', `<span class="key">${esc(l.key)}</span>`], ['Στάλθηκε', l.emailed_at ? time(l.emailed_at) : 'Δεν έχει σταλεί'], ['Mac', l.macs.map((m) => `${esc(m.name || 'Mac')}, ${day(m.seen)}`).join('<br>') || 'Κανένα ακόμα']]) + `<div class="acts">${l.status === 'active' && l.email ? `<button class="b" data-resend="${esc(id)}">Στείλε ξανά το κλειδί</button>` : ''}${l.macs.length ? `<button class="b bad" data-free="${esc(id)}">Ελευθέρωσε τα Mac</button>` : ''}</div>`); },
    good: (k) => {
      const p = of(k), s = (data.set.products || {})[k] || {};
      sheet(p.title, `<form id="good"><label class="sw"><span>Κρύψ’ το από το site<small>Φεύγει από τις λίστες και το μενού. Η σελίδα του ανοίγει ακόμα με link.</small></span><input type="checkbox" name="hidden"${s.hidden ? ' checked' : ''}></label>${p.soon ? '' : `<label class="sw"><span>Παύση<small>Το κουμπί του γράφει «Not available right now».${p.away ? ` Στο ${esc(p.away)} αγοράζεται ακόμα.` : ''}</small></span><input type="checkbox" name="paused"${s.paused ? ' checked' : ''}></label>`}<label>Περιγραφή, στα αγγλικά όπως το site<textarea name="one" maxlength="120" placeholder="${esc(p.one)}">${esc(s.one)}</textarea></label>${p.offer ? `<label>Σηματάκι πάνω στην κάρτα<input name="offer" maxlength="40" placeholder="${esc(p.offer)}" value="${esc(s.offer)}"></label>` : ''}<p class="say">Τιμή: ${esc(p.price)} ${esc(p.per)}. Δεν αλλάζει από εδώ, γιατί πρέπει να αλλάξει μαζί στο Paddle, στο Lab και στο themadlions.com/pricing/. Άφησε ένα πεδίο κενό για να μείνει το κανονικό κείμενο.</p><p class="err" role="alert"></p><button class="b g">Αποθήκευση</button></form>`);
      form($('good'), async (f) => {
        const v = {}; if (f.hidden.checked) v.hidden = true; if (f.paused?.checked) v.paused = true; for (const n of ['one', 'offer']) if (f[n]?.value.trim()) v[n] = f[n].value.trim();
        const all = { ...(data.set.products || {}) }; if (Object.keys(v).length) all[k] = v; else delete all[k];
        await put('products', all); $('sheet').close(); draw(); toast('Αποθηκεύτηκε. Εσύ το βλέπεις αμέσως, οι επισκέπτες σε περίπου δύο λεπτά.');
      });
    },
  };
  const coupons = async () => {
    const box = $('couponList');
    try {
      const xs = data.coupons ||= (await fn({ action: 'discounts' })).discounts; if (!box.isConnected) return;
      const state = (c) => c.status !== 'active' ? ['Σταμάτησε', ''] : c.until && Date.parse(c.until) < Date.now() ? ['Έληξε', ''] : c.limit && c.used >= c.limit ? ['Τελείωσε', ''] : ['Ενεργό', 'good'];
      box.innerHTML = xs.length ? `<div class="list">${xs.map((c) => `<div><span>${esc(c.code || c.text)}</span><span class="r">${c.type === 'percentage' ? `${esc(c.amount)}%` : money(c.amount, c.currency)}</span><small>${c.used}${c.limit ? ` από ${c.limit}` : ''} χρήσεις${c.until ? `<br>Έως ${day(c.until)}` : ''}</small>${tag(state(c))}${c.status === 'active' ? `<span class="acts"><button class="b bad" data-off="${esc(c.id)}">Σταμάτα το</button></span>` : ''}</div>`).join('')}</div>` : none('Κανένα κουπόνι ακόμα.');
    } catch (e) { box.innerHTML = none(`Τα κουπόνια δεν ήρθαν από το Paddle: ${esc(why(e))}`); }
  };
  const newCoupon = () => {
    sheet('Νέο κουπόνι', `<form id="coupon"><label>Κωδικός<input name="code" maxlength="32" pattern="[A-Za-z0-9]{3,32}" title="Λατινικά γράμματα και αριθμοί, από 3 έως 32" autocapitalize="characters" autocomplete="off" required placeholder="ROAR20"></label><label>Έκπτωση %<input name="percent" type="number" inputmode="numeric" min="1" max="90" required></label><label>Στις συνδρομές<select name="months"><option value="0">Μόνο στην πρώτη πληρωμή</option><option value="3">Στις πρώτες 3 πληρωμές</option><option value="12">Στις πρώτες 12 πληρωμές</option></select></label><label>Πόσες φορές, κενό για όσες θέλουν<input name="limit" type="number" inputmode="numeric" min="1" max="100000"></label><label>Ισχύει έως, κενό για πάντα<input name="until" type="date"></label><p class="say">Ισχύει αμέσως, σε αληθινές αγορές και σε όλα τα προϊόντα που πληρώνονται με Paddle.</p><p class="err" role="alert"></p><button class="b g">Φτιάξ’ το</button></form>`);
    form($('coupon'), async (f) => {
      const { discount } = await fn({ action: 'discount_add', code: f.code.value.trim(), percent: Number(f.percent.value), months: Number(f.months.value), limit: Number(f.limit.value || 0), until: f.until.value ? new Date(f.until.value + 'T23:59:59').toISOString() : null });
      data.coupons = [discount, ...(data.coupons || [])]; $('sheet').close(); draw(); toast(`Το κουπόνι ${discount.code} ισχύει.`);
    });
  };
  const csv = () => {
    const cell = (v) => { let s = String(v ?? ''); if (/^[=+\-@\t]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; }, n = (v) => ((Number(v) || 0) / 100).toFixed(2).replace('.', ',');
    const rows = [['Ημερομηνία', 'Αριθμός', 'Τιμολόγιο', 'Πελάτης', 'Προϊόν', 'Πλάνο', 'Νόμισμα', 'Χωρίς ΦΠΑ', 'ΦΠΑ', 'Σύνολο', 'Επιστράφηκαν', 'Κατάσταση'], ...data.orders.map((x) => [time(x.at), x.id, x.invoice, mailOf(x.customer), x.product, x.price, x.currency, n(x.net), n(x.tax), n(x.total), n(x.back), x.state[0]])];
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + rows.map((r) => r.map(cell).join(';')).join('\r\n')], { type: 'text/csv' })); a.download = 'roarstars-orders.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };
  // a step with an effect asks once more, on the same button
  const sure = (b, t) => { if (b.dataset.sure) return true; b.dataset.sure = 1; const was = b.textContent; b.textContent = t; setTimeout(() => { delete b.dataset.sure; b.textContent = was; }, 4000); return false; };
  const act = async (b, run) => { b.disabled = true; try { await run(); } catch (e) { toast(why(e)); } finally { b.disabled = false; } };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) { if (e.target === $('sheet')) $('sheet').close(); return; }
    const d = b.dataset;
    if (d.tab) go(d.tab); else if (d.filter) { filter = d.filter; draw(); } else if ('close' in d) $('sheet').close();
    else if (d.order) show.order(d.order); else if (d.person) show.person(d.person); else if (d.lic) show.lic(d.lic); else if (d.good) show.good(d.good);
    else if (b.id === 'csv') csv(); else if (b.id === 'addCoupon') newCoupon(); else if (b.id === 'again') start();
    else if (d.theme) act(b, async () => { await put('theme', d.theme); draw(); toast('Έγινε. Εσύ το βλέπεις αμέσως, οι επισκέπτες σε περίπου δύο λεπτά.'); });
    else if (d.look) act(b, async () => { await put('products', { ...(data.set.products || {}), _look: d.look }); draw(); toast('Έγινε. Εσύ το βλέπεις αμέσως, οι επισκέπτες σε περίπου δύο λεπτά.'); });
    else if (d.off) { if (sure(b, 'Σίγουρα;')) act(b, async () => { const { discount } = await fn({ action: 'discount_off', id: d.off }); data.coupons = data.coupons.map((c) => c.id === discount.id ? discount : c); coupons(); toast('Το κουπόνι σταμάτησε.'); }); }
    else if (d.resend) { if (sure(b, 'Να σταλεί;')) act(b, async () => { const r = await fn({ action: 'resend', licence: d.resend }); toast(`Στάλθηκε στο ${r.to}`); }); }
    else if (d.free) { if (sure(b, 'Σίγουρα;')) act(b, async () => { await rpc('shop_free_macs', { p_licence: d.free }); data.lic.find((l) => l.id === d.free).macs = []; draw(); show.lic(d.free); toast('Τα Mac ελευθερώθηκαν. Το κλειδί ισχύει.'); }); }
  });
  document.addEventListener('input', (e) => { if (e.target.id !== 'find') return; find = e.target.value; const at = e.target.selectionStart; draw(); const i = $('find'); i.focus(); try { i.setSelectionRange(at, at); } catch (x) {} });
  ses ? start() : door();
})();
