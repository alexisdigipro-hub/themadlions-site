'use strict' // without it the functions below would replace window.open and window.find
{
const $ = i => document.getElementById(i), os = $('os'), rm = matchMedia('(prefers-reduced-motion:reduce)')
let keep = {}; try { keep = JSON.parse(localStorage.getItem('roar-os') || '{}') } catch {}
window.OS = { wall: WALLS.some(w => w.id === keep.wall) ? keep.wall : 'desert', look: keep.look || '' }
const save = () => { try { localStorage.setItem('roar-os', JSON.stringify({ wall: OS.wall, look: OS.look })) } catch {} }
const DOCK = ['all', 'roarmail', 'roarme', 'roarwriter', 'roarlist', 'roartransfer', '|', 'cal', 'tasks', 'people', 'projects', 'settings']
const HOME = [['cal', 'tasks', 'people', 'projects', 'roartransfer', 'roardino', 'profile', 'settings'], ['news', 'roardino-social', 'roarref', 'roarmask', 'roar3d']], PDOCK = ['roarmail', 'roarme', 'roarwriter', 'roarlist']
const W = {}; let z = 1, front = null, phone = null, timer = 0
const badge = id => { const n = APPS[id]?.badge?.(); return n ? `<em class="bdg">${n}</em>` : '' }
const btn = (id, label) => `<button class="app" data-open="${id}" aria-label="${id === 'all' ? 'Όλα τα apps' : APPS[id].n}">${ico(id)}${badge(id)}${label ? `<span>${APPS[id].n}</span>` : ''}</button>`
const mark = '<svg viewBox="520 340 900 1260" fill="currentColor" aria-hidden="true"><rect x="548" y="820" width="189" height="790" rx="15" transform="rotate(-22.700 643 1215)"/><rect x="648" y="575" width="189" height="740" rx="15" transform="rotate(-22.700 743 945)"/><rect x="883" y="622" width="189" height="740" rx="15" transform="rotate(-22.700 978 992)"/><rect x="1095" y="617" width="189" height="740" rx="15" transform="rotate(-22.700 1190 987)"/><rect x="1194" y="345" width="189" height="740" rx="15" transform="rotate(-22.700 1289 715)"/></svg>'

function look() {
  const w = WALLS.find(x => x.id === OS.wall); $('wall').style.cssText = `background-image:url(${w.src});background-position:${phone ? w.pos : 'center'}`
  document.documentElement.style.colorScheme = OS.look || ''
}
const next = () => DB.events.filter(e => e.all ? e.at >= day(0) : e.at > new Date())
function widgets() {
  const d = new Date(), ev = next().slice(0, 2), tk = DB.tasks.filter(t => !t.done && !t.ask && !t.to).slice(0, 3)
  return `<div class="wdg day" data-open="cal" role="button" tabindex="0"><span>${d.toLocaleDateString('el-GR', { weekday: 'long' })}</span><strong>${d.getDate()}</strong>${ev.map(e => `<p><i style="background:${P(e.p)?.color || '#889'}"></i><b>${esc(e.t)}</b><small>${when(e.at)}, ${e.all ? 'όλη μέρα' : hm(e.at)}</small></p>`).join('') || '<small>Τίποτα στο πρόγραμμα.</small>'}</div><div class="wdg"><button class="wt" data-open="tasks">Tasks</button>${tk.map(taskRow).join('') || '<small>Κανένα ανοιχτό task.</small>'}</div>`
}
function paint() { // everything outside the windows
  $('desk').innerHTML = `<div class="wdgs">${widgets()}</div><div class="folders">${DB.projects.slice(0, 5).map((p, i) => `<button data-open="projects" data-at="${i}"><svg viewBox="0 0 64 52" aria-hidden="true"><path d="M2 9a6 6 0 016-6h15l6 6h27a6 6 0 016 6v29a6 6 0 01-6 6H8a6 6 0 01-6-6z" fill="${p.color}"/><path d="M2 18h60v26a6 6 0 01-6 6H8a6 6 0 01-6-6z" fill="#fff" fill-opacity=".28"/></svg><span>${esc(p.name)}</span></button>`).join('')}</div>`
  $('dock').innerHTML = DOCK.map(id => id === '|' ? '<hr>' : `<div class="slot ${W[id] ? 'run' : ''}" data-tip="${id === 'all' ? 'Όλα τα apps' : APPS[id].n}">${btn(id)}</div>`).join('') + Object.keys(W).filter(id => !DOCK.includes(id)).map((id, i) => `${i ? '' : '<hr>'}<div class="slot run" data-tip="${APPS[id].n}">${btn(id)}</div>`).join('')
  const sc = $('home').querySelector('.pages')?.scrollLeft || 0
  $('home').innerHTML = `<div class="pages">${HOME.map((g, i) => `<div class="hp">${i ? '' : `<div class="wdgs">${widgets()}</div>`}<div class="grid">${g.map(a => btn(a, 1)).join('')}</div></div>`).join('')}</div><button class="find" data-do="spot">${svg(G.search)}Αναζήτηση</button><div class="pdock">${PDOCK.map(a => btn(a)).join('')}</div>`
  $('home').querySelector('.pages').scrollLeft = sc
  bar()
}
function bar() {
  $('bar').innerHTML = `<button data-menu="roar" aria-label="Roar">${mark}</button><b>${front ? APPS[front].n : 'Roar'}</b><button data-menu="win">Παράθυρο</button><button data-menu="go">Μετάβαση</button><span class="sp"></span><button data-do="spot" aria-label="Αναζήτηση">${svg(G.search)}</button><button data-do="news" class="bell" aria-label="Ειδοποιήσεις">${svg(G.news)}${DB.news.some(n => !n.read) ? '<i></i>' : ''}</button><button data-do="news" class="clk"></button>${DB.user ? `<button data-open="profile" class="prf-me" aria-label="Το προφίλ σου">${me('')}</button>` : ''}`; tick()
}
function tick() {
  const d = new Date(), t = hm(d)
  document.querySelectorAll('.clk').forEach(c => c.textContent = d.toLocaleDateString('el-GR', { weekday: 'short', day: 'numeric', month: 'short' }) + '  ' + t)
  document.querySelectorAll('.big-t').forEach(c => c.textContent = t); document.querySelectorAll('.st-t').forEach(c => c.textContent = t)
}
function lock(st, err = '') { // st: out, mfa, wait
  closeAll(); clearInterval(timer); os.classList.add('locked'); $('lock').className = ''; $('lock').inert = false
  const f = { out: `<form data-form="in"><input name="e" id="lge" type="email" autocomplete="email" aria-label="Email" placeholder="Email"><input name="p" id="lgp" type="password" autocomplete="current-password" aria-label="Κωδικός" placeholder="Κωδικός"><button class="go">Είσοδος με Roar Account</button></form><small><a href="${ACC}">Νέος λογαριασμός ή ξέχασες τον κωδικό;</a></small>`,
    mfa: `<form data-form="code"><input name="c" id="lgc" inputmode="numeric" autocomplete="one-time-code" maxlength="8" aria-label="6ψήφιος κωδικός" placeholder="Ο 6ψήφιος κωδικός"><button class="go">Επιβεβαίωση</button></form>`, wait: '<b class="spin"></b>' }[st]
  $('lock').innerHTML = `<div class="lt"><span>${new Date().toLocaleDateString('el-GR', { weekday: 'long', day: 'numeric', month: 'long' })}</span><strong class="big-t"></strong></div><div class="lu">${st === 'wait' ? '' : mark}${f}<p role="alert">${esc(err)}</p></div>`; tick()
  if (st !== 'wait' && !phone) $('lock').querySelector('input').focus()
}
async function enter() {
  try {
    const st = await LIVE.session(); if (st !== 'in') return lock(st)
    lock('wait'); const bad = await LIVE.all()
    paint(); os.classList.remove('locked'); $('lock').className = 'off'; $('lock').inert = true
    if (bad.length) toast('Δεν φορτώθηκαν: ' + bad.join(', ') + '. Ανανέωσε τη σελίδα.')
    clearInterval(timer); timer = setInterval(() => { if (!document.hidden) LIVE.news().then(() => { paint(); draw('news') }).catch(() => {}) }, 60000)
  } catch (x) { lock('out', x.message) }
}
async function leave() { shutAll(); await LIVE.signOut().catch(() => {}); lock('out'); paint() }
const shutAll = () => { Object.keys(W).forEach(k => { W[k].el.remove(); delete W[k] }); front = null; os.classList.remove('inapp') }
let tt; const toast = t => { $('toast').textContent = t; $('toast').hidden = false; clearTimeout(tt); tt = setTimeout(() => $('toast').hidden = true, 5000) }
// write, read again what changed, show it. An error is told and nothing pretends to be saved
async function act(write, ...again) { try { const r = await write(); await Promise.all(again.map(f => f())); redraw(); return r ?? true } catch (x) { toast('Δεν αποθηκεύτηκε: ' + (x.message || x)); redraw(); return false } }
const closeAll = () => ['pad', 'spot', 'panel', 'menu'].forEach(i => $(i).hidden = true)

// ---- windows ----
const inner = id => `<div class="body">${APPS[id].before && !W[id].ready ? '<b class="spin"></b>' : APPS[id].frame ? `<iframe src="${APPS[id].frame}" title="${APPS[id].n}" allow="clipboard-read; clipboard-write; microphone; fullscreen"></iframe>` : APPS[id].draw(W[id].s)}</div>`
function draw(id) { const w = W[id]; if (!w || (APPS[id].frame && w.on)) return
  if (APPS[id].before && !w.ready) { // its own sign-in first, then its page; if that fails, the app asks by itself
    if (!w.wait) w.wait = APPS[id].before().then(r => { if (r === 'other') toast(`Το ${APPS[id].n} είναι συνδεδεμένο με άλλο λογαριασμό. Αποσυνδέσου μέσα από αυτό για να πάρει τον δικό σου.`) }, () => {}).then(() => { if (W[id] === w) { w.ready = 1; draw(id) } })
  } else w.on = 1
  const c = w.el.querySelector('.in'), y = [...c.querySelectorAll('aside,section,.pg')].map(e => e.scrollTop); c.innerHTML = inner(id); c.querySelectorAll('aside,section,.pg').forEach((e, i) => e.scrollTop = y[i] || 0); c.querySelectorAll('[data-end]').forEach(e => e.scrollTop = 1e6) }
const redraw = () => { paint(); Object.keys(W).forEach(draw) }
function from(id, el) { // start the zoom at the icon that was pressed
  const a = [...os.querySelectorAll(`${phone ? '#home' : '#dock'} [data-open="${id}"] .ic`)].find(x => { const r = x.getBoundingClientRect(), o = os.getBoundingClientRect(); return r.width && r.left >= o.left && r.right <= o.right }), r = el.getBoundingClientRect()
  if (!a) return 'scale(.86)'; const b = a.getBoundingClientRect()
  return `translate(${b.left + b.width / 2 - r.left - r.width / 2}px,${b.top + b.height / 2 - r.top - r.height / 2}px) scale(${b.width / r.width},${b.height / r.height})`
}
const zoom = (id, el, out) => { if (rm.matches || !el.animate) return Promise.resolve(); const k = [{ transform: from(id, el), opacity: phone ? .6 : 0 }, { transform: 'none', opacity: 1 }]; return el.animate(out ? k.reverse() : k, { duration: out ? 260 : 360, easing: out ? 'cubic-bezier(.4,0,.7,.2)' : 'cubic-bezier(.2,.9,.25,1)' }).finished.catch(() => {}) }
function open(id, at) {
  closeAll(); if (id === 'all') return pad(); if (!APPS[id]) return
  if (APPS[id].u) return void window.open(APPS[id].u, '_blank', 'noopener')
  const a = APPS[id]; let w = W[id]
  if (w) { if (at != null) { a.pick?.(w.s, at); w.s.i = at; w.s.det = 1 } const was = w.el.hidden; w.el.hidden = false; draw(id); focus(id); if (was) zoom(id, w.el); return }
  w = W[id] = { s: {} }; if (at != null) { a.pick ? a.pick(w.s, at) : w.s.i = at; w.s.det = 1 }
  const el = w.el = document.createElement('div'), n = Object.keys(W).length - 1, r = $('wins').getBoundingClientRect()
  el.className = 'win'; el.dataset.id = id; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', a.n)
  const ww = Math.min(a.w, r.width - 24), wh = Math.min(a.h, r.height - 16)
  el.style.cssText = `width:${ww}px;height:${wh}px;left:${Math.max(12, Math.min(r.width - ww - 12, (r.width - ww) / 2 + n % 5 * 34))}px;top:${Math.max(6, Math.min(r.height - wh - 6, (r.height - wh) / 2 - 10 + n % 5 * 26))}px`
  el.innerHTML = `<header class="tb"><span class="tl"><button data-w="x" aria-label="Κλείσιμο"></button><button data-w="m" aria-label="Ελαχιστοποίηση"></button><button data-w="f" aria-label="Μεγιστοποίηση"></button></span><b>${a.n}</b></header><div class="in"></div><i class="rz"></i><button class="hb" data-w="x" aria-label="Στην αρχική"><i></i></button>`
  $('wins').append(el); draw(id); focus(id); zoom(id, el); paint()
  if (id === 'profile') PROFILE.fresh()
  if (id === 'settings') LIVE.security().then(() => { if (!W.settings?.el.contains(document.activeElement) || document.activeElement.tagName !== 'INPUT') draw('settings') }).catch(x => toast(x.message))
}
function focus(id) { front = id; W[id].el.style.zIndex = ++z; Object.entries(W).forEach(([k, w]) => w.el.classList.toggle('front', k === id)); os.classList.toggle('inapp', !!phone); bar() }
function refocus() { const o = Object.entries(W).filter(([, w]) => !w.el.hidden && !w.bye).sort((a, b) => b[1].el.style.zIndex - a[1].el.style.zIndex)[0]; if (o) focus(o[0]); else { front = null; os.classList.remove('inapp'); bar() } }
async function shut(id, min) { const w = W[id]; if (!w || w.bye) return; w.bye = 1; if (phone) os.classList.remove('inapp'); await zoom(id, w.el, 1); w.bye = 0; if (min) w.el.hidden = true; else { w.el.remove(); delete W[id] } refocus(); paint() }
const max = id => { const e = W[id].el; e.classList.toggle('max') }

// ---- overlays ----
function pad() { $('pad').innerHTML = `<div>${Object.keys(APPS).map(a => btn(a, 1)).join('')}</div>`; $('pad').hidden = false }
function spot() { $('spot').innerHTML = `<div class="sb"><label>${svg(G.search)}<input id="q" autocomplete="off" aria-label="Αναζήτηση" placeholder="Apps, σενάρια, μηνύματα, άνθρωποι"></label><div id="qr"></div></div>`; $('spot').hidden = false; $('q').focus(); find('') }
function find(q) {
  const all = [...Object.entries(APPS).map(([k, a]) => [k, a.n, 'App']), ...DB.projects.map((p, i) => ['projects', p.name, 'Project', i]), ...DB.scripts.map(x => ['roarwriter', x.title || 'Χωρίς τίτλο', 'Σενάριο']), ...DB.lists.map(x => ['roarlist', x.title || 'Χωρίς τίτλο', 'Shot list']), ...DB.events.map(e => ['cal', e.t, when(e.at) + ', ' + span(e), e.id]), ...DB.tasks.map(t => ['tasks', t.t, 'Task']), ...DB.people.map((p, i) => ['people', p.n, p.r || p.email, i])]
  const r = (q ? all.filter(x => plain(x[1] + ' ' + x[2]).includes(plain(q))) : all.slice(0, 5)).slice(0, 7)
  $('qr').innerHTML = r.map((x, i) => `<button class="${i ? '' : 'on'}" data-open="${x[0]}" ${x[3] != null ? `data-at="${esc(x[3])}"` : ''}>${ico(x[0])}<span><b>${esc(x[1])}</b><span>${esc(x[2])}</span></span></button>`).join('') || '<p class="mut">Δεν βρέθηκε κάτι.</p>'
}
function news() { const p = $('panel'), o = p.hidden; closeAll(); p.innerHTML = newsList(DB.news.filter(n => !n.read).slice(0, 8)) + `<div class="wdgs">${widgets()}</div>`; p.hidden = !o }
function menu(k, b) {
  const M = { roar: [['open', 'profile', 'Το προφίλ σου'], ['open', 'settings', 'Ρυθμίσεις'], ['open', 'news', 'Ειδοποιήσεις'], ['link', ACC, 'Το παλιό account'], 0, ['do', 'leave', 'Αποσύνδεση']], win: [...(front ? [['w', 'm', 'Ελαχιστοποίηση'], ['w', 'f', 'Μεγιστοποίηση'], ['w', 'x', 'Κλείσιμο']] : [['do', 'none', 'Κανένα ανοιχτό παράθυρο']]), ...(Object.keys(W).length ? [0] : []), ...Object.keys(W).map(id => ['open', id, APPS[id].n])], go: [['open', 'all', 'Όλα τα apps'], ['do', 'spot', 'Αναζήτηση  ⌘K'], 0, ...DB.projects.map((p, i) => ['open', 'projects', p.name, i])] }[k]
  const same = !$('menu').hidden && $('menu').dataset.k === k; closeAll(); if (same) return
  $('menu').dataset.k = k; $('menu').innerHTML = M.map(m => m ? `<button data-${m[0]}="${m[1]}" ${m[3] != null ? `data-at="${m[3]}"` : ''}>${esc(m[2])}</button>` : '<hr>').join('')
  $('menu').style.left = b.getBoundingClientRect().left - os.getBoundingClientRect().left + 'px'; $('menu').hidden = false
}
function mode() {
  const p = innerWidth < 700; if (p === phone) return
  phone = p; document.body.className = p ? 'phone' : 'mac'; shutAll(); closeAll(); look(); paint()
}
function showEvent(id) { const e = DB.events.find(x => x.id === id); open('cal'); const s = W.cal.s; if (e) { s.sel = e.at; s.m = new Date(e.at.getFullYear(), e.at.getMonth(), 1); s.ev = id } draw('cal') }

// ---- input ----
const DO = { spot() { closeAll(); spot() }, news, leave, none: closeAll }
document.addEventListener('click', e => {
  const t = e.target.closest('button,[data-open],a,label'), win = e.target.closest('.win'), id = win?.dataset.id
  if (!t) { if (e.target.id === 'pad' || e.target.parentNode?.id === 'pad' || e.target.id === 'spot' || e.target.closest('#desk,#wins,#wall')) closeAll(); return }
  const d = t.dataset
  if (d.read) return void act(() => LIVE.read(d.read), LIVE.news).then(() => { if (!$('panel').hidden) { $('panel').hidden = true; news() } })
  if ('readall' in d) return void act(() => LIVE.read(), LIVE.news)
  if (t.tagName === 'A') return
  if (d.menu) return menu(d.menu, t)
  if (d.link) return void window.open(d.link, '_blank', 'noopener')
  if (d.w) { const k = id || front; closeAll(); return d.w === 'f' ? max(k) : shut(k, d.w === 'm') }
  if (d.do === 'undet') { W[id].s.det = 0; return draw(id) }
  if (d.do) return DO[d.do]()
  if (d.open) { if (e.target.closest('.task')) return; if (t.closest('#dock') && W[d.open] && front === d.open && !W[d.open].el.hidden) return shut(d.open, 1); if (d.open === 'cal' && d.at) return showEvent(d.at); return open(d.open, d.at != null ? +d.at : null) }
  if (d.pick != null) { const s = W[id].s; s.det = 1; s.i = +d.pick; return draw(id) }
  if (d.ev != null) { if (id !== 'cal') return showEvent(d.ev); W.cal.s.ev = d.ev; draw('cal'); return W.cal.el.querySelector('#ft')?.focus() }
  if (d.drop) { if (t.dataset.sure) { W.cal.s.ev = ''; return void act(() => LIVE.dropEvent(d.drop), () => LIVE.events(W.cal?.s.m)) } t.dataset.sure = 1; t.textContent = 'Σίγουρα; Πάτα ξανά'; return }
  if (d.yes || d.no) return void act(() => LIVE.answer(d.yes || d.no, !!d.yes), LIVE.tasks)
  if (d.end) return void act(() => LIVE.endSession(d.end), LIVE.security)
  if (d.mon != null) { const s = W[id].s; if (d.mon === '0') { s.m = s.sel = null } else s.m = new Date(s.m.getFullYear(), s.m.getMonth() + +d.mon, 1); s.ev = ''; draw(id); return void LIVE.events(s.m).then(() => draw(id)).catch(x => toast(x.message)) }
  if (d.day) { W[id].s.sel = new Date(+d.day); W[id].s.ev = ''; return draw(id) }
  if (d.wall) { OS.wall = d.wall; save(); look(); return draw(id) }
  if (d.look != null) { OS.look = d.look; save(); look(); return draw(id) }
})
document.addEventListener('change', e => { const i = e.target.dataset?.tick; if (i) act(() => LIVE.tick(i, e.target.checked), LIVE.tasks) })
document.addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target, k = f.dataset.form, v = n => f.elements[n]?.type === 'checkbox' ? f.elements[n].checked : (f.elements[n]?.value || '').trim(), b = f.querySelector('button'); b.disabled = true
  if (k === 'in' || k === 'code') { const st = k === 'in' ? 'out' : 'mfa', mail = k === 'in' ? v('e') : ''; try { await (k === 'in' ? LIVE.signIn(mail, f.elements.p.value) : LIVE.code(v('c'))); await enter() } catch (x) { lock(st, x.message); if (mail) $('lge').value = mail } return }
  if (k === 'task' && v('t')) { await act(() => LIVE.addTask(v('t'), v('d'), v('p')), LIVE.tasks); W.tasks?.el.querySelector('#tkv').focus(); return }
  if (k === 'project' && v('t')) { const id = await act(() => LIVE.addProject(v('t')), LIVE.projects); if (id && W.projects) { W.projects.s.i = Math.max(0, DB.projects.findIndex(p => p.id === id)); W.projects.s.det = 1; draw('projects') } return }
  if (k === 'ev' && v('t') && v('d')) { const s = W.cal.s, x = Object.fromEntries(['t', 'd', 'all', 'from', 'to', 'where', 'p'].map(n => [n, v(n)])), id = s.ev === 'new' ? null : s.ev; try { await LIVE.saveEvent(id, x); s.ev = ''; s.sel = new Date(x.d + 'T00:00:00'); s.m = new Date(s.sel.getFullYear(), s.sel.getMonth(), 1); await LIVE.events(s.m); redraw() } catch (y) { toast('Δεν αποθηκεύτηκε: ' + y.message); b.disabled = false } return }
  if (k === 'profile') { try { await PROFILE.save(); await LIVE.profile(); redraw(); toast('Αποθηκεύτηκε.') } catch (x) { toast(x.message); b.disabled = false } return }
  if (k === 'pass') { try { await LIVE.password(f.elements.p.value); f.reset(); toast('Ο κωδικός άλλαξε.') } catch (x) { toast(x.message) } }
  b.disabled = false
})
document.addEventListener('input', e => { if (e.target.id === 'q') find(e.target.value); if ('pq' in e.target.dataset) { const s = W.people.s; s.q = e.target.value; W.people.el.querySelector('.plist').innerHTML = peopleList(s) } })
document.addEventListener('keydown', e => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k' && !os.classList.contains('locked')) { e.preventDefault(); closeAll(); spot() }
  if (e.key === 'Escape') closeAll()
  if (e.key === 'Enter' && e.target.id === 'q') $('qr').querySelector('.on')?.click()
  if (e.key === 'Enter' && e.target.classList?.contains('wdg')) e.target.click()
  if (/Arrow(Down|Up)/.test(e.key) && e.target.id === 'q') { e.preventDefault(); const b = [...$('qr').querySelectorAll('button')], i = b.findIndex(x => x.classList.contains('on')), n = b[(i + (e.key === 'ArrowDown' ? 1 : -1) + b.length) % b.length]; b.forEach(x => x.classList.toggle('on', x === n)) }
})
document.addEventListener('pointerdown', e => {
  const win = e.target.closest('.win')
  if (win && !phone && front !== win.dataset.id) focus(win.dataset.id)
  if (!e.target.closest('#menu,#bar')) $('menu').hidden = true
  if (!e.target.closest('#panel,#bar')) $('panel').hidden = true
  if (win && !phone && !win.classList.contains('max')) {
    const rz = e.target.closest('.rz'), tb = e.target.closest('.tb')
    if ((tb && !e.target.closest('button')) || rz) {
      e.preventDefault(); const x = e.clientX, y = e.clientY, l = win.offsetLeft, t = win.offsetTop, w = win.offsetWidth, h = win.offsetHeight, R = $('wins')
      const mv = m => { const dx = m.clientX - x, dy = m.clientY - y; if (rz) { win.style.width = Math.max(340, w + dx) + 'px'; win.style.height = Math.max(260, h + dy) + 'px' } else { win.style.left = Math.max(80 - w, Math.min(R.offsetWidth - 80, l + dx)) + 'px'; win.style.top = Math.max(0, Math.min(R.offsetHeight - 40, t + dy)) + 'px' } }
      os.classList.add('drag'); const up = () => { os.classList.remove('drag'); removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up) }
      addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up)
    }
  }
  if (phone && e.target.closest('.hb')) { // swipe up
    const y = e.clientY, up = m => { removeEventListener('pointerup', up); if (y - m.clientY > 40) shut(win.dataset.id) }; addEventListener('pointerup', up)
  }
})
document.addEventListener('dblclick', e => { const b = e.target.closest('.tb'); if (b && !phone && !e.target.closest('button')) max(b.parentNode.dataset.id) })
$('dock').addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || rm.matches) return; $('dock').querySelectorAll('.slot').forEach(s => { const r = s.getBoundingClientRect(), d = Math.abs(e.clientX - r.left - r.width / 2); s.style.setProperty('--k', Math.max(0, 1 - d / 120).toFixed(3)) }) })
$('dock').addEventListener('pointerleave', () => $('dock').querySelectorAll('.slot').forEach(s => s.style.setProperty('--k', 0)))
addEventListener('resize', mode); setInterval(tick, 5000)
PROFILE.wire(toast, redraw); mode(); lock('wait'); enter()
const frameOf = id => W[id]?.el.querySelector('iframe')?.contentWindow
addEventListener('message', e => {
  const d = e.data; if (!d || os.classList.contains('locked')) return
  if (d.rs === 1 && e.origin === ONE.WRITER && e.source === frameOf('roarwriter')) { if (d.type === 'hello' || d.type === 'need-session') ONE.hand('roarwriter', e.source); if (d.type === 'signout') leave() }
  if (d.type === 'roardino:ready' && e.origin === location.origin && e.source === frameOf('roardino')) ONE.hand('roardino', e.source)
})
sb.auth.onAuthStateChange(ev => {
  if (ev === 'TOKEN_REFRESHED') setTimeout(() => ['roarwriter', 'roardino'].forEach(id => frameOf(id) && ONE.hand(id, frameOf(id))), 0)
  if (ev === 'SIGNED_OUT' && !os.classList.contains('locked')) { shutAll(); DB = EMPTY(); lock('out'); paint() } })
}
