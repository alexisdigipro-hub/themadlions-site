'use strict';
/* RoarSheet (Roardino App until 31 Dec 2026: its tables, keys and messages keep the old word), the call sheet of a shoot in one link.
   Accounts and call sheets live in RoarMe's Supabase project: Auth for sign-in, tables roardino_profiles and roardino_ordinos
   (row-level security, owner only). Nothing touches the hub. Send publishes a copy behind a short link ?t=<token>, read through
   roardino_get(); #o= links (the whole call sheet packed in the address) stay as the way out when the server does not answer.
   The files: texts.js the two languages, sheet.js the call sheet itself, motion.js RoarRef's movements, app.js accounts and screens. */

const STORE_KEY = 'roardino:v1'; // drafts from before accounts, moved into the account on first sign-in
const SB_URL = 'https://bzmjhbnwhdwmncxkqkdl.supabase.co';
const SB_KEY = 'sb_publishable_7mQ3e0NH5lCmdoIKx2-FUA_EgCoXx9X'; // public by design; the rules are in the database
const QUERY = new URLSearchParams(location.search);
// Inside RoarMe (/roarsheet/?embed=1 in a frame): no sign-in here, RoarMe posts the user's short-lived access token and RoarSheet
// acts as that user. The refresh token never leaves RoarMe.
const EMBED = QUERY.has('embed');
// Inside RoarSet (?embed=1&suite=1, on this same site): the same hand-over, no Send to chat, and RoarSet's Projects button brings back the list.
const SUITE = EMBED && QUERY.has('suite');
const CHAT = EMBED && !SUITE;
const ROARME_ORIGINS = ['https://roarme.app', 'https://www.roarme.app', 'https://alexisdigipro-hub.github.io', 'app://roarme', 'capacitor://localhost'];
const okParent = o => ROARME_ORIGINS.includes(o) || (SUITE && o === location.origin) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o);
const BASE = location.pathname + (EMBED ? '?embed=1' + (SUITE ? '&suite=1' : '') : '');
const app = $('#app');
let sb = null, embedToken = null, parentOrigin = null;
let session = null, profile = null, roarMe = null, isAdmin = false; // roarMe: the user's RoarMe profile, when they have one
let leaveEditor = null; // set while the editor is open: saves what is waiting, answers true when all is in

/* Supabase's code comes only when there is an account to talk to: the crew's page does without it and opens faster on set. */
let sbReady = null;
function needSb(){
  return sbReady ||= new Promise((ok, no) => {
    const s = h('script', { src: 'supabase.js?v=2.45.4' });
    s.onload = () => {
      sb = EMBED ? window.supabase.createClient(SB_URL, SB_KEY, { accessToken: async () => embedToken })
        : window.supabase.createClient(SB_URL, SB_KEY, { auth: { storageKey: 'roardino-auth', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
      if (!EMBED) watchAuth();
      ok(sb);
    };
    s.onerror = () => { sbReady = null; s.remove(); no(new Error('no connection')); };
    document.head.append(s);
  });
}
async function rpc(fn, args){ const { data, error } = await sb.rpc(fn, args); if (error) throw error; return data; }

/* ---------- small parts every screen uses ---------- */
const icon = k => h('span', { class: 'ic', html: ICON[k] });
const btn = (label, onclick, { cls = '', ic, main, round, danger, ...rest } = {}) =>
  h('button', { type: 'button', class: ['pill', main && 'main', round && 'round', danger && 'danger', cls].filter(Boolean).join(' '), ...(round ? { title: label, 'aria-label': label } : {}), onclick, ...rest },
    ic ? icon(ic) : null, round ? null : h('span', { class: 'w' }, label));
const extLink = (href, label, cls) => h('a', { class: cls, href, target: '_blank', rel: 'noopener' }, label);
const legal = part => '../legal/roarsheet/?lang=' + LANG + (part ? '#' + part : '');
function toast(msg){
  const t = $('#toast'); t.textContent = msg; t.classList.add('on'); replay(t, 'gl-toast', 400);
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2400);
}
// a row of choices with the glass that travels
function seg(options, now, pick, { label, cls = '' } = {}){
  const box = h('div', { class: 'seg ' + cls, role: 'group', 'aria-label': label });
  const bs = options.map(([v, l, ic]) => h('button', { type: 'button', 'aria-pressed': String(v === now), title: ic ? l : null, 'aria-label': ic ? l : null,
    onclick: () => { if (v === now) return; now = v; bs.forEach((b, i) => b.setAttribute('aria-pressed', String(options[i][0] === v))); move(); pick(v); } }, ic ? icon(ic) : l));
  box.append(...bs);
  const move = lens(box);
  return box;
}
/* A window: Esc and a tap outside close it, Tab stays inside, and the focus goes back where it was. */
function openWindow(title, body, { sticky, key, onclose } = {}){
  if (key && document.querySelector(`.modal[data-k="${key}"]`)) return () => {};
  const back = document.activeElement;
  const card = h('div', { class: 'card', role: 'dialog', 'aria-modal': 'true', 'aria-label': title, tabindex: '-1' }, h('h2', {}, title), body);
  const bg = h('div', { class: 'modal', 'data-k': key || '' }, card);
  const close = () => { if (!bg.isConnected) return; document.removeEventListener('keydown', keys, true); bg.remove(); if (back && back.isConnected) back.focus({ preventScroll: true }); if (onclose) onclose(); };
  const keys = e => {
    if ([...document.querySelectorAll('.modal')].pop() !== bg) return;
    if (e.key === 'Escape' && !sticky){ e.preventDefault(); close(); }
    if (e.key === 'Tab'){
      const f = [...card.querySelectorAll('button,a[href],input,textarea')].filter(x => !x.disabled && x.offsetWidth); if (!f.length) return;
      const a = document.activeElement, i = f.indexOf(a);
      if (e.shiftKey ? i <= 0 : i === f.length - 1 || i < 0){ e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); }
    }
  };
  bg.addEventListener('pointerdown', e => { if (e.target === bg && !sticky) close(); });
  document.addEventListener('keydown', keys, true);
  document.body.append(bg);
  const first = card.querySelector('input:not([readonly]):not([disabled])'); (first && MOUSE ? first : card).focus({ preventScroll: true });
  return close;
}
// a question with two answers; resolves true for the first
function ask(title, text, yes, { no = T('Ακύρωση'), danger, sticky } = {}){
  return new Promise(res => {
    let said = false;
    const close = openWindow(title, h('div', { class: 'stack' }, h('p', {}, text), h('div', { class: 'two' },
      btn(no, () => close()), btn(yes, () => { said = true; close(); }, { main: true, cls: danger ? 'red' : '' }))), { sticky, onclose: () => res(said) });
  });
}
// the window keeps clear of a phone's keyboard: it takes the height that is really seen
if (window.visualViewport){
  const see = () => document.documentElement.style.setProperty('--seen', visualViewport.height + 'px');
  visualViewport.addEventListener('resize', see); see();
}
const note = (title, text, ...more) => h('div', { class: 'v-error' }, h('div', {}, title ? h('h2', {}, title) : null, text ? h('p', {}, text) : null, more));
const loading = text => h('div', { class: 'v-error' }, h('div', { class: 'loading' }, h('i', {}), text || T('Φόρτωση…')));
const brand = () => h('a', { class: 'mark', href: BASE + '#home', 'aria-label': 'RoarSheet' }, 'Roar', h('b', {}, 'Sheet'));
// every page's head: something at each side, the name in the middle
const head = (left, mid, right) => h('header', { class: 'bar' }, h('div', { class: 'side-l' }, left), h('div', { class: 'mid' }, mid), h('div', { class: 'side-r' }, right));
function langSwitch(){
  return seg([['en', 'EN'], ['el', 'GR']], LANG, l => {
    try { localStorage.setItem('roarsheet-lang', l); } catch {}
    const u = new URL(location.href); u.searchParams.delete('lang'); history.replaceState(null, '', u);
    setTimeout(() => location.reload(), CALM ? 0 : 260);
  }, { label: T('Γλώσσα'), cls: 'lang' });
}

/* ---------- storage: the signed-in account's call sheets ---------- */
const COLS = 'id,data,token,published_at,updated_at';
// Home reads only what a card shows, not the pictures inside every call sheet
const CARD = 'id,token,published_at,updated_at,title:data->project->>title,artist:data->project->>artist,thumb:data->project->>thumb,date:data->day->>date,call:data->day->>callTime,label:data->day->>label,place:data->loc->>name,accent:data->look->>accent';
const table = () => sb.from('roardino_ordinos');
const good = ({ data, error }) => { if (error) throw error; return data; };
const OWN = ['id', 'token', 'publishedAt', 'updatedAt', 'rev', 'pub'];
const fromRow = r => Object.assign(normalize(r.data), { id: r.id, token: r.token, publishedAt: r.published_at, rev: r.updated_at });
const toData = o => { const d = clone(o); for (const k of OWN) delete d[k]; return d; };
async function listOrdinos(){
  return good(await table().select(CARD).order('updated_at', { ascending: false })).map(r => ({ ...r, thumb: PICTURE.test(r.thumb || '') ? r.thumb : '', accent: HEX.test(r.accent || '') ? r.accent : '#d40000' }));
}
// the cover of one made before there were small pictures
async function coverOf(id){ const r = good(await table().select('cover:data->project->>cover').eq('id', id).maybeSingle()); return r && PICTURE.test(r.cover || '') ? r.cover : ''; }
async function getOrdino(id){ const r = good(await table().select(COLS).eq('id', id).maybeSingle()); return r && fromRow(r); }
async function createOrdino(o){ return fromRow(good(await table().insert({ data: toData(o) }).select(COLS).single())); }
/* Saves only over the version it was opened from. If another device or tab saved in between, or deleted it, nothing is written over:
   it throws { clash, theirs } and the editor asks. */
async function saveOrdino(o){
  const r = good(await table().update({ data: toData(o), updated_at: new Date().toISOString() }).eq('id', o.id).eq('updated_at', o.rev).select('updated_at').maybeSingle());
  if (r){ o.rev = r.updated_at; return; }
  throw Object.assign(new Error('clash'), { clash: true, theirs: await getOrdino(o.id) });
}
// Duplicate (Alex, 23 Oct): a new call sheet with everything in it, not yet sent (no link of its own)
async function duplicateOrdino(o){ const c = clone(o); c.project.title = (c.project.title || T('Ordino')) + T(' (αντίγραφο)'); return createOrdino(c); }
async function deleteOrdino(id){ good(await table().delete().eq('id', id)); }
async function newOrdino(){
  const o = blankOrdino();
  if (profile && profile.company) o.project.company = profile.company;
  try { location.hash = '#edit/' + (await createOrdino(o)).id; } catch { toast(T('Δεν δημιουργήθηκε. Έλεγξε τη σύνδεση.')); }
}
// each draft leaves this device as soon as it is in the account, so a cut connection never brings one in twice
async function importLocalDrafts(){
  let list; try { list = JSON.parse(localStorage.getItem(STORE_KEY) || '[]'); } catch { return 0; }
  if (!Array.isArray(list) || !list.length) return 0;
  let n = 0; const left = [];
  for (const d of list){ try { await createOrdino(normalize(d)); n++; } catch { left.push(d); } }
  try { left.length ? localStorage.setItem(STORE_KEY, JSON.stringify(left)) : localStorage.removeItem(STORE_KEY); } catch {}
  return n;
}
async function loadProfile(){
  const u = session.user;
  const [admin, person, mine] = await Promise.all([
    rpc('roar_is_admin').catch(() => false),
    sb.from('roar_people').select('username,display_name,avatar_url').eq('id', u.id).maybeSingle(),
    sb.from('roardino_profiles').select('name,company,role,phone').eq('id', u.id).maybeSingle()]);
  isAdmin = !!admin; roarMe = person.data || null;
  // one profile for every Roar app: the name and the photo are the Roar Account's own; company, role and phone are here
  if (mine.data){ profile = mine.data; if (roarMe && roarMe.display_name) profile.name = roarMe.display_name; return; }
  // first visit: the name comes from sign-up, or from RoarMe for someone who already has RoarMe
  const meta = u.user_metadata || {};
  profile = { name: (roarMe && (roarMe.display_name || roarMe.username)) || str(meta.name, 200), company: str(meta.company, 200), role: '', phone: '' };
  if (!mine.error) await sb.from('roardino_profiles').insert({ id: u.id, ...profile });
}

/* ---------- sending ---------- */
// into a RoarMe chat goes the old address, which sends on here: a RoarMe not yet updated knows only that one as a card
const linkFor = token => location.origin + (CHAT ? '/roardino/' : location.pathname) + '?t=' + token;
// the working copy goes behind the call sheet's short link, the same one every time
async function publishOrdino(o){ o.token = await rpc('roardino_publish', { p_id: o.id }); o.publishedAt = new Date().toISOString(); return linkFor(o.token); }
// Inside RoarMe: publish, then hand RoarMe what it needs to post the call sheet as a card in the open chat.
async function sendToChat(o){
  try {
    const url = await publishOrdino(o);
    window.parent.postMessage({ type: 'roardino:send', ordino: { v: 1, url, token: o.token, title: o.project.title || '', artist: o.project.artist || '',
      label: o.day.label || T('Ordino'), date: o.day.date || '', call: o.day.callTime || '', place: o.loc.name || '', accent: o.look.accent || '#d40000' } }, parentOrigin);
    toast(T('Στάλθηκε στη συνομιλία'));
  } catch { toast(T('Δεν στάλθηκε. Δοκίμασε ξανά.')); }
}
// With no server: the whole call sheet inside the address, with smaller pictures so the link stays light enough for a message.
async function buildShareUrl(o){
  const s = forCrew(o);
  for (const k of [...OWN, 'createdAt']) delete s[k];
  delete s.project.thumb;
  s.project.cover = s.details.cover ? await shrinkDataUrl(s.project.cover, 640, .55, 'image/jpeg') : '';
  s.project.logo = await shrinkDataUrl(s.project.logo, 220, .9, 'image/png');
  s.blocks = s.blocks.filter(b => b.on);
  return location.origin + location.pathname + '#o=' + await pack(s);
}

/* ---------- which screen ---------- */
let booted = false, turn = 0;
const view = (cls, ...kids) => { document.body.className = [EMBED && 'embedded', cls].filter(Boolean).join(' '); app.replaceChildren(...kids.filter(Boolean)); window.scrollTo(0, 0); };
// another site that shows RoarSheet inside its own page could trick a signed-in person into pressing things: there, no account
const framed = !EMBED && window.top !== window && (() => { try { return window.top.location.origin !== location.origin; } catch { return true; } })();
async function route(){
  const me = ++turn, hash = location.hash, t = new URLSearchParams(location.search).get('t');
  if (leaveEditor){ const f = leaveEditor; leaveEditor = null; if (!await f()) toast(T('Δεν αποθηκεύτηκε ακόμα. Ξαναδοκιμάζω, μην κλείσεις τη σελίδα.')); if (me !== turn) return; }
  if (t && !hash.startsWith('#edit/') && hash !== '#home') return viewToken(t, me);
  if (hash.startsWith('#o=')) return viewPacked(hash.slice(3), me);
  if (hash === '#demo'){ viewCrew(demoOrdino()); if (window.top === window) app.append(h('a', { class: 'pill round demo-back', href: BASE + '#home', title: T('Πίσω'), 'aria-label': T('Πίσω') }, icon('back'))); return; }
  if (framed) return view('', note('RoarSheet', T('Άνοιξέ το στη δική του σελίδα.'), extLink(BASE, T('Άνοιγμα'), 'pill main')));
  try { await needSb(); } catch { return view('', note(T('Δεν φόρτωσε'), T('Έλεγξε τη σύνδεση στο internet και ανανέωσε τη σελίδα.'))); }
  if (!booted) await start();
  if (me !== turn) return;
  if (EMBED && !session) return view('', loading(SUITE ? T('Σύνδεση…') : T('Σύνδεση με το RoarMe…')));
  if (SUITE) window.parent.postMessage({ type: 'roardino:at', id: hash.startsWith('#edit/') ? hash.slice(6) : null }, location.origin);
  if (halfIn) return viewCode();
  if (!session) return viewAuth();
  if (hash.startsWith('#edit/')){
    view('', loading());
    let o; try { o = await getOrdino(hash.slice(6)); } catch { if (me === turn) view('', note(T('Δεν υπάρχει σύνδεση'), T('Έλεγξε τη σύνδεση στο internet και ανανέωσε τη σελίδα.'), h('a', { class: 'pill', href: BASE + '#home' }, T('Πίσω')))); return; }
    if (me !== turn) return;
    if (o) return viewEditor(o);
    toast(T('Αυτό το ordino δεν υπάρχει πια'));
  }
  if (hash === '#admin' && isAdmin) return viewAdmin();
  return viewHome();
}
window.addEventListener('hashchange', route);

/* ---------- who is signed in ---------- */
// Two-step verification (30 Dec 2026): an account with a verified authenticator gets nothing from the database until its
// 6-digit code is typed (roar_aal_ok), so the page asks for it before anything loads.
let halfIn = null, recovering = false; // recovering: came from the email for a new password
const claims = t => { try { return JSON.parse(new TextDecoder().decode(b64u.dec(t.split('.')[1]))); } catch { return null; } };
function lacksCode(s){
  if (!s || !s.user || !(s.user.factors || []).some(x => x.status === 'verified')) return false;
  const c = claims(s.access_token); return !c || c.aal !== 'aal2';
}
// turned on from another device: this one's copy of the account does not know yet, so it is asked once at the start
async function freshFactors(){
  const { data } = await sb.auth.getUser().catch(() => ({}));
  if (data && data.user && session && session.user.id === data.user.id && lacksCode({ ...session, user: data.user })){ halfIn = { ...session, user: data.user }; session = null; profile = null; route(); }
}
async function onSignedIn(){
  try { await loadProfile(); } catch {}
  if (EMBED) return; // drafts saved in a normal browser tab are not this frame's to move
  const n = await importLocalDrafts();
  if (n) toast(n === 1 ? T('Μπήκε 1 ordino από αυτή τη συσκευή στον λογαριασμό σου') : T('Μπήκαν {n} ordino από αυτή τη συσκευή στον λογαριασμό σου').replace('{n}', n));
}
function forget(){ profile = null; roarMe = null; isAdmin = false; }
function watchAuth(){
  sb.auth.onAuthStateChange((event, s) => {
    if (halfIn && s && s.user.id === halfIn.user.id && lacksCode({ ...s, user: halfIn.user })) return; // the code is being typed
    const half = halfIn; halfIn = lacksCode(s) ? s : null;
    if (halfIn && event === 'PASSWORD_RECOVERY') recovering = true;
    if (halfIn || (half && !s)){ session = null; forget(); if (booted) setTimeout(route, 0); return; }
    const was = session && session.user.id;
    session = s;
    // Supabase advises against awaiting its own calls inside this callback, so the work runs on the next tick.
    setTimeout(async () => {
      if (event === 'PASSWORD_RECOVERY' || (recovering && s)){ recovering = false; openPassword(true); }
      if (!booted) return;
      const now = s && s.user.id;
      if (now && now !== was){ forget(); await onSignedIn(); if (/^#(access_token|error)/.test(location.hash)) history.replaceState(null, '', location.pathname); route(); }
      if (!now && was){ forget(); route(); }
    }, 0);
  });
}
async function start(){
  if (EMBED){ startEmbed(); booted = true; return; }
  try { const { data } = await sb.auth.getSession(); session = data.session; } catch {}
  if (lacksCode(session)){ halfIn = session; session = null; }
  if (session){ freshFactors(); await onSignedIn(); }
  booted = true;
}
function startEmbed(){
  window.addEventListener('message', async e => {
    const d = e.data || {};
    if (e.source !== window.parent || !okParent(e.origin)) return;
    if (SUITE && d.type === 'roardino:home'){ if (location.hash) location.hash = ''; return; }
    if (d.type !== 'roardino:session' || typeof d.access_token !== 'string') return;
    const c = claims(d.access_token); if (!c || !c.sub) return;
    embedToken = d.access_token; parentOrigin = e.origin;
    if (session && session.user.id === c.sub) return; // a refreshed token for the same person
    session = { user: { id: c.sub, email: c.email || '', user_metadata: c.user_metadata || {} } };
    await onSignedIn(); route();
  });
  window.parent.postMessage({ type: 'roardino:ready' }, '*');
  setTimeout(() => { if (!session) view('', note(SUITE ? T('Δεν συνδέθηκε') : T('Δεν συνδέθηκε με το RoarMe'), SUITE ? T('Ανανέωσε τη σελίδα του RoarSet.') : T('Κλείσε το παράθυρο και άνοιξέ το ξανά.'))); }, 10000);
}

/* ---------- what the crew opens ---------- */
// A sample for the Lab page and for first-time visitors: drawn cover, no stored data.
function demoOrdino(){
  const c = document.createElement('canvas'); c.width = 640; c.height = 430;
  const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 640, 430); g.addColorStop(0, '#4b525d'); g.addColorStop(.55, '#2b3038'); g.addColorStop(1, '#15171b');
  x.fillStyle = g; x.fillRect(0, 0, 640, 430);
  const r = x.createRadialGradient(470, 150, 10, 470, 150, 260); r.addColorStop(0, 'rgba(212,0,0,.85)'); r.addColorStop(1, 'rgba(212,0,0,0)');
  x.fillStyle = r; x.fillRect(0, 0, 640, 430);
  for (let i = 0; i < 9; i++){ x.fillStyle = 'rgba(0,0,0,.45)'; x.fillRect(i * 74, 300 - ((i * 41) % 90), 56, 200); }
  const o = blankOrdino();
  Object.assign(o.project, { title: 'Night Shoot', artist: 'Music video · Athens', company: 'THEMADLIONS', cover: c.toDataURL('image/jpeg', .7), coverPos: { x: 50, y: 40, z: 1, o: .15 } });
  Object.assign(o.day, { date: isoDay(3), callTime: '18:30', wrapTime: '02:00', index: 1, count: 2 });
  o.groupCalls = [ { who: 'Production crew', time: '16:30' }, { who: 'Camera & lighting', time: '17:00' }, { who: 'Cast / Make-up', time: '18:30' } ];
  Object.assign(o.loc, { name: 'Rouf Railway', address: 'Konstantinoupoleos Ave, Athens 118 54', lat: '37.97640', lon: '23.70610' });
  o.program = [ { from: '18:30', to: '19:30', what: 'Set up' }, { from: '19:30', to: '22:00', what: 'Shoot · Playback' }, { from: '22:00', to: '22:30', what: 'Break' }, { from: '22:30', to: '02:00', what: 'Shoot · Story' } ];
  o.notes = 'Warm clothes, it gets cold after midnight.';
  return o;
}
async function viewToken(token, me){
  view('viewer', loading());
  let res;
  try {
    // the visitor's number is new at each opening and kept nowhere: one stored for counting would need consent like a cookie (26 Dec 2026)
    const r = await fetch(SB_URL + '/rest/v1/rpc/roardino_get', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: SB_KEY }, body: JSON.stringify({ p_token: token, p_visitor: uid() }) });
    if (!r.ok) throw 0;
    res = await r.json();
  } catch { if (me === turn) view('viewer', note(T('Δεν υπάρχει σύνδεση'), T('Έλεγξε το internet και άνοιξε ξανά το link.'), btn(T('Ανανέωση'), () => location.reload(), { main: true }))); return; }
  if (me !== turn) return;
  if (!res || !res.data) return view('viewer', note(T('Αυτό το ordino δεν υπάρχει πια'), T('Ζήτα από την παραγωγή το τρέχον link.')));
  viewCrew(normalize(res.data), res.updatedAt);
}
async function viewPacked(packed, me){
  view('viewer', loading());
  let o; try { o = normalize(await unpack(packed)); } catch { o = null; }
  if (me !== turn) return;
  o ? viewCrew(o) : view('viewer', note(T('Το link δεν άνοιξε'), T('Μάλλον κόπηκε στην αντιγραφή. Ζήτα να σου το ξαναστείλουν.')));
}
function viewCrew(o, updatedAt){
  const root = h('div', { class: 'viewer-root' });
  view('viewer' + (o.look.theme === 'light' ? ' v-light' : ''), root);
  document.title = (o.project.title ? o.project.title + ' · ' : '') + (o.day.label || T('Ordino'));
  document.documentElement.lang = o.look.lang;
  paintOrdino(root, o, { updatedAt });
  wireOrdinoActions(root, o);
}

/* ---------- sign in / sign up ---------- */
const AUTH_ERR = [
  [/invalid login/i, 'Λάθος email ή κωδικός.'],
  [/not confirmed/i, 'Δεν έχεις επιβεβαιώσει ακόμα το email σου. Άνοιξε το link που σου στείλαμε.'],
  [/already registered|already exists/i, 'Υπάρχει ήδη λογαριασμός με αυτό το email. Συνδέσου ή ζήτα νέο κωδικό.'],
  [/at least|weak|short/i, 'Ο κωδικός θέλει τουλάχιστον 8 χαρακτήρες.'],
  [/rate|too many|seconds/i, 'Πολλές προσπάθειες. Περίμενε λίγο και δοκίμασε ξανά.'],
  [/valid email|invalid email|email address/i, 'Το email δεν φαίνεται σωστό.'],
];
const authErr = e => { const m = (e && e.message) || ''; for (const [re, t] of AUTH_ERR) if (re.test(m)) return T(t); return T('Κάτι δεν πήγε καλά. Δοκίμασε ξανά.'); };
// the address in the mails (confirm, new password): the old one, which Supabase has on its list; it sends on here with its #token
const appUrl = () => location.origin + location.pathname.replace('/roarsheet/', '/roardino/');

// Sign in with Roar Account (3 Nov 2026): the account page lives on this same site, so when it is signed in here the
// app allows itself at once with that session; otherwise the account page opens in a new tab and asks Allow.
// roar-connect makes a one-time sign-in token that becomes RoarSheet's own session (verifyOtp).
async function roarAccountSignIn(say){
  const FN = SB_URL + '/functions/v1/roar-connect';
  const call = async (body, token) => {
    const r = await fetch(FN, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: SB_KEY, ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || j.error) throw new Error(j.error || 'HTTP ' + r.status);
    return j;
  };
  // signed in on the account page of this site? Then no tab at all; else one opened now, from the click (not blocked)
  let acct = null;
  try { acct = JSON.parse(localStorage.getItem('roar-account') || 'null'); } catch (e) {}
  if (!(acct && acct.access_token && (acct.expires_at || 0) * 1000 > Date.now() + 30e3)) acct = null;
  const tab = acct ? null : window.open('', '_blank');
  try {
    say(T('Σύνδεση…'));
    const start = await call({ do: 'start', app: 'roardino' });
    start.url += '&as=roarsheet'; // the id is shared with roardino.com, so the account page is told which name to show
    let allowed = false;
    if (acct) { try { await call({ do: 'allow', code: start.code }, acct.access_token); allowed = true; } catch (e) {} }
    if (!allowed) {
      if (tab) tab.location.href = start.url; else window.open(start.url, '_blank');
      say(T("Πάτα «Επιτρέπω» στη σελίδα που άνοιξε. Κωδικός {n}").replace("{n}", start.code));
    }
    const until = Date.now() + 10 * 60e3;
    while (Date.now() < until) {
      const a = await call({ do: 'poll', code: start.code, secret: start.secret });
      if (a.expired) break;
      if (a.token_hash) {
        const { error } = await sb.auth.verifyOtp({ type: 'magiclink', token_hash: a.token_hash });
        if (error) throw error;
        say('');
        return;
      }
      await new Promise((r) => setTimeout(r, 2000));
    }
    say(T('Ο κωδικός έληξε. Πάτα ξανά «Σύνδεση με Roar Account».'), 'err');
  } catch (e) { try { if (tab && !tab.closed && tab.location.href === 'about:blank') tab.close(); } catch (x) {} say(authErr(e), 'err'); }
}

const messageLine = () => { const p = h('p', { class: 'msg', role: 'status' }); return [p, (t, kind = '') => { p.textContent = t; p.className = 'msg' + (kind ? ' ' + kind : ''); }]; };
const field = (label, control, hint) => h('label', { class: 'field' }, h('span', {}, label), control, hint ? h('small', { class: 'hint' }, hint) : null);
const signOut = () => sb.auth.signOut({ scope: 'local' });

function viewCode(){
  document.title = T('RoarSheet · Επαλήθευση');
  const [msg, say] = messageLine();
  const box = h('input', { class: 'input', inputmode: 'numeric', autocomplete: 'one-time-code', maxlength: '8', placeholder: '123 456', 'aria-label': T('6ψήφιος κωδικός') });
  view('gate-page', head(langSwitch(), brand()), h('main', { class: 'gate one' }, h('form', { class: 'card gate-card', novalidate: true, onsubmit: async e => {
    e.preventDefault();
    const code = box.value.replace(/\D/g, '');
    if (code.length !== 6) return say(T('Γράψε τον 6ψήφιο κωδικό.'), 'err');
    say(T('Σύνδεση…'));
    const { data, error } = await sb.auth.mfa.listFactors();
    const f = data && data.totp && data.totp.find(x => x.status === 'verified');
    if (error || !f) return say(authErr(error), 'err');
    const r = await sb.auth.mfa.challengeAndVerify({ factorId: f.id, code });
    if (r.error) return say(/invalid|expired|code/i.test(r.error.message || '') ? T('Λάθος κωδικός. Δοκίμασε τον επόμενο.') : authErr(r.error), 'err');
    say(''); // watchAuth takes it from here, with the full session
  } }, h('h2', {}, T('Επαλήθευση δύο βημάτων')), h('p', {}, T('Γράψε τον 6ψήφιο κωδικό από την εφαρμογή επαλήθευσης.')), box,
    h('button', { class: 'pill main wide', type: 'submit' }, T('Επαλήθευση')), msg, btn(T('Αποσύνδεση'), signOut, { cls: 'wide' }))));
}

function viewAuth(mode = 'in'){
  document.title = T('RoarSheet · Σύνδεση');
  const f = { name: '', company: '', email: '', password: '' };
  const [msg, say] = messageLine();
  const inp = (key, label, type = 'text', extra = {}) => field(label, h('input', { class: 'input', type, value: f[key], oninput: e => { f[key] = e.target.value; }, ...extra }));
  const card = h('form', { class: 'card gate-card', novalidate: true }), body = h('div', { class: 'stack' });
  card.append(seg([['in', T('Σύνδεση')], ['up', T('Νέος λογαριασμός')]], mode, m => { mode = m; say(''); draw(); }, { cls: 'fill', label: T('Σύνδεση') }), body);
  const draw = () => {
    const up = mode === 'up';
    body.replaceChildren(...[
      up ? inp('name', T('Ονοματεπώνυμο'), 'text', { autocomplete: 'name' }) : btn(T('Σύνδεση με Roar Account'), () => roarAccountSignIn(say), { main: true, cls: 'wide' }),
      up ? inp('company', T('Εταιρεία / παραγωγή (προαιρετικό)'), 'text', { autocomplete: 'organization' }) : h('p', { class: 'or' }, T('ή με email και κωδικό')),
      inp('email', 'Email', 'email', { autocomplete: 'email', inputmode: 'email' }),
      inp('password', up ? T('Κωδικός (τουλάχιστον 8 χαρακτήρες)') : T('Κωδικός'), 'password', { autocomplete: up ? 'new-password' : 'current-password' }),
      h('button', { class: 'pill wide' + (up ? ' main' : ''), type: 'submit' }, up ? T('Δημιουργία λογαριασμού') : T('Σύνδεση')),
      msg,
      up ? h('p', { class: 'hint' }, T('Με τη δημιουργία λογαριασμού αποδέχεσαι τους '), extLink(legal('terms'), T('Όρους χρήσης')), T(' και την '), extLink(legal('privacy'), T('Πολιτική απορρήτου')), '.')
        : h('div', { class: 'stack mid-text' }, btn(T('Ξέχασες τον κωδικό;'), forgot, { cls: 'small' }), h('p', { class: 'hint' }, T('Αν έχεις ήδη λογαριασμό στο RoarMe, μπαίνεις με τα ίδια στοιχεία.')))]);
    replay(body, 'gl-in', 700);
  };
  async function forgot(){
    if (!f.email.trim()) return say(T('Γράψε πρώτα το email σου και πάτα ξανά «Ξέχασες τον κωδικό;».'), 'err');
    say(T('Αποστολή…'));
    const { error } = await sb.auth.resetPasswordForEmail(f.email.trim(), { redirectTo: appUrl() });
    error ? say(authErr(error), 'err') : say(T('Σου στείλαμε email με link για νέο κωδικό.'), 'ok');
  }
  card.addEventListener('submit', async e => {
    e.preventDefault();
    const go = card.querySelector('button[type=submit]'), email = f.email.trim(), up = mode === 'up';
    if (!email || !f.password) return say(T('Συμπλήρωσε email και κωδικό.'), 'err');
    if (up && !f.name.trim()) return say(T('Γράψε το όνομά σου.'), 'err');
    if (up && f.password.length < 8) return say(T('Ο κωδικός θέλει τουλάχιστον 8 χαρακτήρες.'), 'err');
    go.disabled = true; say(up ? T('Δημιουργία…') : T('Σύνδεση…'));
    const { data, error } = up
      ? await sb.auth.signUp({ email, password: f.password, options: { emailRedirectTo: appUrl(), data: { name: f.name.trim(), company: f.company.trim() } } })
      : await sb.auth.signInWithPassword({ email, password: f.password });
    go.disabled = false;
    if (error) return say(authErr(error), 'err');
    if (up && !data.session){ card.querySelector('.seg button').click(); say(T('Σχεδόν έτοιμο: σου στείλαμε email στο {n}. Άνοιξε το link για να ενεργοποιηθεί ο λογαριασμός και μετά συνδέσου εδώ.').replace('{n}', () => email), 'ok'); }
  });
  draw();
  const FEATS = [
    [T('Call, πρόγραμμα, τοποθεσία'), T('Calls ανά ομάδα, το πρόγραμμα της μέρας, σκηνές, cast και crew, σε ένα όμορφο φύλλο.')],
    [T('Καιρός και δύση, μόνα τους'), T('Βάζεις τη διεύθυνση και συμπληρώνονται καιρός, ανατολή και δύση για το μέρος και τη μέρα.')],
    [T('Ένα link για το συνεργείο'), T('Ανοίγει σε κάθε κινητό: χάρτης, κλήση με ένα πάτημα, η μέρα στο ημερολόγιο.')],
    [T('Αλλάζεις, ενημερώνεται'), T('Ξαναπατάς Αποστολή και το ίδιο link δείχνει πια τις αλλαγές. Όλα σου τα ordino στον λογαριασμό σου.')],
  ];
  const STEPS = [
    [T('Φτιάχνεις'), T('Πελάτης, τίτλος, ημερομηνία, general call, ημέρα 1 από 3. Δίπλα βλέπεις ζωντανά πώς θα φαίνεται στο κινητό. Για την επόμενη μέρα, κάνεις ένα αντίγραφο και αλλάζεις μόνο ό,τι άλλαξε.')],
    [T('Στέλνεις'), T('Πατάς Αποστολή link και παίρνεις ένα link. Το αντιγράφεις ή το μοιράζεσαι όπου μιλάει το συνεργείο. Μέσα στο RoarMe πάει κατευθείαν στη συνομιλία ως κάρτα.')],
    [T('Το ανοίγουν όλοι'), T('Χωρίς λογαριασμό και χωρίς εφαρμογή, σε κάθε κινητό. Πατάνε ένα τηλέφωνο και καλούν, βάζουν τη μέρα στο ημερολόγιό τους, και με ένα link του Google Maps ανοίγουν τις οδηγίες ως την τοποθεσία.')],
  ];
  const INSIDE = [
    [T('Calls ανά ομάδα'), T('Τι ώρα θέλεις την κάθε ομάδα, π.χ. production crew 07:00, cast και make-up 07:30, δίπλα στο general call και το εκτιμώμενο wrap.')],
    [T('Τοποθεσία'), T('Όνομα, διεύθυνση, link από το Google Maps και ο άνθρωπος του χώρου με το τηλέφωνό του. Αν θες, parking, το πλησιέστερο νοσοκομείο και δεύτερη τοποθεσία.')],
    [T('Πρόγραμμα και σκηνές'), T('Η σειρά της μέρας ώρα με ώρα και οι σκηνές που γυρίζονται, μαζί με το διάλειμμα για φαγητό.')],
    [T('Cast, crew, επαφές'), T('Cast και crew με ρόλο και ώρα call. Οι επαφές της παραγωγής με το τηλέφωνό τους, που καλείται με ένα πάτημα.')],
    [T('Καιρός και φως'), T('Από την τοποθεσία και την ημερομηνία βγαίνουν μόνες τους η ανατολή και η δύση, και για τις επόμενες δύο εβδομάδες περίπου ο καιρός με την πιθανότητα βροχής.')],
    [T('Η δική σου εμφάνιση'), T('Dark, Glass ή Light, το χρώμα σου, φωτογραφία cover και το λογότυπο της παραγωγής. Βάζεις τις ενότητες με τη σειρά που θες και τους δίνεις τον δικό σου τίτλο.')],
  ];
  const tiles = (list, cls) => h('div', { class: 'tiles ' + cls }, list.map(([t, d], i) => h('div', { class: 'sec tile' }, h('span', { class: 'no' }, String(i + 1)), h('b', {}, t), h('p', {}, d))));
  view('gate-page',
    head(langSwitch(), brand(), h('a', { class: 'pill', href: '#demo' }, T('Παράδειγμα'))),
    h('main', { class: 'gate' },
      h('section', { class: 'gland' },
        h('h1', { html: T('Το ordino σου,<br><b>σε ένα link.</b>') }),
        h('p', { class: 'gl-sub' }, T('Φτιάξε το φύλλο της ημέρας ενός γυρίσματος σε λίγα λεπτά και στείλ’ το στο συνεργείο. Με λογαριασμό, όλα σου τα ordino σε ένα μέρος, από κάθε συσκευή.')),
        h('ul', { class: 'gl-pts' }, FEATS.map(([t]) => h('li', {}, t)))),
      h('div', { class: 'gl-phone', 'aria-hidden': 'true' }, h('div', { class: 'phone' }, h('iframe', { src: BASE + '#demo', title: T('Ένα ordino σε κινητό'), loading: 'lazy', tabindex: '-1' })), h('small', {}, T('Έτσι το βλέπει το συνεργείο'))),
      h('div', { class: 'gbox' }, card)),
    h('section', { class: 'more' }, h('h2', { html: T('Τι κάνει <b>για σένα</b>.') }), tiles(FEATS, 'four')),
    h('section', { class: 'more' }, h('h2', { html: T('Από το γραφείο <b>στο set</b>.') }), tiles(STEPS, 'three')),
    h('section', { class: 'more' }, h('h2', { html: T('Όλη η μέρα, <b>σε μία σελίδα</b>.') }), tiles(INSIDE, 'three')),
    h('section', { class: 'more' }, h('div', { class: 'sec strip' }, h('b', {}, T('Και μέσα στο RoarMe')),
      h('p', {}, T('Στα PROjects του RoarMe το RoarSheet ανοίγει ήδη συνδεδεμένο. Φτιάχνεις το ordino, πατάς Στείλε, μένει στο project και μπαίνει στη συνομιλία ως κάρτα. Ο λογαριασμός σου στο RoarMe δουλεύει και εδώ.')),
      h('a', { class: 'pill', href: '../roarme/' }, T('Γνώρισε το RoarMe')))),
    foot());
}
const foot = () => h('footer', { class: 'pfoot' }, h('a', { class: 'pfl', href: legal('privacy'), target: '_blank', rel: 'noopener' }, T('Πολιτική απορρήτου')), h('a', { class: 'pfl', href: legal('terms'), target: '_blank', rel: 'noopener' }, T('Όροι χρήσης')),
  h('a', { class: 'pfby', href: 'https://themadlions.com/', target: '_blank', rel: 'noopener', html: 'By <b>THEMADLIONS</b>' }));

/* ---------- account ---------- */
function openPassword(recovery){
  const pw = h('input', { class: 'input', type: 'password', autocomplete: 'new-password', placeholder: T('Τουλάχιστον 8 χαρακτήρες') });
  const [msg, say] = messageLine();
  const close = openWindow(recovery ? T('Βάλε νέο κωδικό') : T('Αλλαγή κωδικού'), h('form', { class: 'stack', novalidate: true, onsubmit: async e => {
    e.preventDefault();
    if (pw.value.length < 8) return say(T('Ο κωδικός θέλει τουλάχιστον 8 χαρακτήρες.'), 'err');
    const { error } = await sb.auth.updateUser({ password: pw.value });
    if (error) return say(authErr(error), 'err');
    close(); toast(T('Ο κωδικός άλλαξε'));
  } }, field(T('Νέος κωδικός'), pw), msg, h('div', { class: recovery ? 'stack' : 'two' }, recovery ? null : btn(T('Ακύρωση'), () => close()), h('button', { class: 'pill main', type: 'submit' }, T('Αποθήκευση')))), { sticky: recovery, key: 'pw' });
}
function openAccount(){
  const p = { name: '', company: '', role: '', phone: '', ...profile };
  const fld = (key, label, type = 'text', extra = {}) => field(label, h('input', { class: 'input', type, maxlength: '200', value: p[key] || '', oninput: e => { p[key] = e.target.value; }, ...extra }));
  const [msg, say] = messageLine();
  const close = openWindow(T('Ο λογαριασμός σου'), h('form', { class: 'stack', novalidate: true, onsubmit: async e => {
    e.preventDefault();
    const mine = { name: p.name, company: p.company, role: p.role, phone: p.phone };
    let { data, error } = await sb.from('roardino_profiles').update({ ...mine, updated_at: new Date().toISOString() }).eq('id', session.user.id).select('id');
    if (!error && !data.length) ({ error } = await sb.from('roardino_profiles').insert({ id: session.user.id, ...mine }));
    // the name belongs to the Roar Account, so it changes in every Roar app
    const nm = p.name.trim().slice(0, 64), who = !error && roarMe && nm && nm !== roarMe.display_name ? await sb.from('roar_profiles').update({ display_name: nm }).eq('id', session.user.id) : {};
    if (error || who.error) return say(T('Δεν αποθηκεύτηκε. Δοκίμασε ξανά.'), 'err');
    if (roarMe && nm) roarMe.display_name = nm;
    profile = p; close(); toast(T('Αποθηκεύτηκε')); if (!location.hash.startsWith('#edit/')) route();
  } },
    h('p', { class: 'who' }, session.user.email, roarMe ? h('small', {}, T('Συνδεδεμένο με RoarMe') + (roarMe.username ? ' · @' + roarMe.username : '')) : null),
    h('div', { class: 'two' }, fld('name', T('Ονοματεπώνυμο'), 'text', { autocomplete: 'name' }), fld('phone', T('Τηλέφωνο'), 'tel', { autocomplete: 'tel', inputmode: 'tel' })),
    h('div', { class: 'two' }, fld('company', T('Εταιρεία / παραγωγή'), 'text', { autocomplete: 'organization' }), fld('role', T('Ρόλος'), 'text', { placeholder: T('π.χ. Παραγωγός') })),
    h('p', { class: 'hint' }, T('Η εταιρεία μπαίνει αυτόματα ως υπογραφή σε κάθε νέο ordino.')), msg,
    h('div', { class: 'two' }, btn(T('Κλείσιμο'), () => close()), h('button', { class: 'pill main', type: 'submit' }, T('Αποθήκευση'))),
    h('hr', {}),
    h('div', { class: 'two' }, btn(T('Αλλαγή κωδικού'), () => { close(); openPassword(false); }), btn(T('Αποσύνδεση'), async () => { close(); if (leaveEditor) await leaveEditor(); await signOut(); }, { danger: true })),
    h('p', { class: 'hint' }, T('Για διαγραφή λογαριασμού: RoarMe > Settings > Privacy and Security > Delete My Account, ή γράψε στο lab@themadlions.com.'))), { key: 'me' });
}
const meButton = () => EMBED ? null : h('button', { type: 'button', class: 'me', title: T('Λογαριασμός'), 'aria-label': T('Λογαριασμός'), onclick: openAccount },
  roarMe && /^https:/.test(roarMe.avatar_url || '') ? h('img', { src: roarMe.avatar_url, alt: '' }) : initials((profile && profile.name) || (session && session.user.email)));

/* ---------- home ---------- */
const kept = (k, d) => { try { return localStorage.getItem('roarsheet-' + k) || d; } catch { return d; } };
const keep = (k, v) => { try { localStorage.setItem('roarsheet-' + k, v); } catch {} };
async function viewHome(){
  document.title = 'RoarSheet';
  const me = turn;
  let list = null, query = '', sort = kept('sort', 'day'), shape = kept('shape', innerWidth < 700 ? 'rows' : 'tiles');
  const body = h('div', { class: 'pbody-list' }, loading());
  const reload = async () => {
    try { list = await listOrdinos(); } catch { if (me === turn) body.replaceChildren(note('', T('Δεν φόρτωσαν τα ordino σου. Έλεγξε τη σύνδεση και ανανέωσε.'), btn(T('Ανανέωση'), reload, { main: true }))); return; }
    if (me === turn) draw(true);
  };
  const open = r => { location.hash = '#edit/' + r.id; };
  const copy = async r => { try { await duplicateOrdino(await getOrdino(r.id)); toast(T('Έγινε αντίγραφο')); reload(); } catch { toast(T('Δεν έγινε αντίγραφο')); } };
  const remove = async r => {
    if (!await ask(T('Να διαγραφεί αυτό το ordino;'), r.token ? T('Το link που έστειλες θα σταματήσει να ανοίγει.') : T('Δεν γυρίζει πίσω.'), T('Διαγραφή'), { danger: true })) return;
    try { await deleteOrdino(r.id); list = list.filter(x => x !== r); draw(); } catch { toast(T('Δεν διαγράφηκε')); }
  };
  const send = async (r, e) => { const b = e.currentTarget; b.disabled = true; try { await sendToChat(await getOrdino(r.id)); r.token = r.token || true; } catch { toast(T('Δεν στάλθηκε. Δοκίμασε ξανά.')); } b.disabled = false; };
  const acts = r => h('div', { class: 'acts' }, CHAT ? btn(T('Στείλε'), e => send(r, e), { main: true, cls: 'small' }) : null,
    btn(T('Αντίγραφο'), () => copy(r), { ic: 'dup', round: true }), btn(T('Διαγραφή'), () => remove(r), { ic: 'trash', round: true, danger: true }));
  const far = d => { const n = Math.round((new Date(d + 'T12:00') - new Date(isoDay() + 'T12:00')) / 864e5); return n === 0 ? T('Σήμερα') : n === 1 ? T('Αύριο') : T('Σε {n} μέρες').replace('{n}', () => n); };
  const thumb = (r, big) => {
    const el = h('button', { type: 'button', class: 'thumb', style: `--acc:${r.accent}`, 'aria-label': T('Άνοιγμα') + ': ' + (r.title || T('Χωρίς τίτλο')), onclick: () => open(r) });
    const pic = src => { el.style.backgroundImage = `url("${src}")`; el.classList.add('pic'); };
    if (r.thumb) pic(r.thumb); else if (r.seen === undefined) coverOf(r.id).then(c => { r.seen = c; if (c){ r.thumb = c; pic(c); } }).catch(() => {});
    el.append(h('span', { class: 'when' }, big ? h('em', {}, far(r.date)) : null, h('small', {}, 'Call'), str(r.call) || '--:--'));
    return el;
  };
  const sent = r => h('span', { class: 'sent' + (r.token ? '' : ' no') }, r.token ? T('Στάλθηκε') : T('Δεν στάλθηκε'));
  const words = r => h('div', { class: 'meta' }, h('b', {}, str(r.title) || T('Χωρίς τίτλο')), h('small', {}, [r.date && fmtDate(r.date), str(r.place) || str(r.artist)].filter(Boolean).join(' · ') || T('Χωρίς ημερομηνία')), sent(r));
  const card = r => shape === 'tiles' ? h('article', { class: 'pcard' }, thumb(r), h('div', { class: 'pfootline' }, words(r), acts(r))) : h('article', { class: 'prow' }, thumb(r), words(r), acts(r));
  // the next shoot stands alone and first, with its buttons in words
  const next = r => h('article', { class: 'pnext' }, thumb(r, true), words(r), h('div', { class: 'three' },
    CHAT ? btn(T('Στείλε'), e => send(r, e), { main: true, ic: 'share' }) : btn(T('Άνοιγμα'), () => open(r), { ic: 'pen' }), btn(T('Αντίγραφο'), () => copy(r), { ic: 'dup' }), btn(T('Διαγραφή'), () => remove(r), { ic: 'trash', danger: true })));
  const part = (title, n, body) => h('section', { class: 'pgroup' }, h('h2', {}, title, n ? h('span', {}, n) : null), body);
  const group = (title, rows) => rows.length ? part(title, rows.length, h('div', { class: shape === 'tiles' ? 'pgrid' : 'plist' }, rows.map(card))) : null;
  const draw = first => {
    if (!list) return;
    fresh.hidden = !list.length; tools.hidden = list.length < 4; // a few are all in front of you: nothing to search or sort
    const q = tools.hidden ? '' : query.trim().toLocaleLowerCase(), hit = list.filter(r => !q || [r.title, r.artist, r.place, r.label].some(x => String(x || '').toLocaleLowerCase().includes(q)));
    const today = isoDay(), out = [];
    if (sort === 'day' || tools.hidden){
      const soon = hit.filter(r => r.date >= today).sort((a, b) => a.date + a.call < b.date + b.call ? -1 : 1), one = q ? null : soon.shift();
      if (one) out.push(part(T('Το επόμενο γύρισμα'), 0, next(one)));
      out.push(group(one ? T('Μετά από αυτό') : T('Επόμενα γυρίσματα'), soon),
        group(T('Χωρίς ημερομηνία'), hit.filter(r => !r.date)),
        group(T('Περασμένα'), hit.filter(r => r.date && r.date < today).sort((a, b) => a.date > b.date ? -1 : 1)));
    }
    else out.push(group(T('Όλα τα ordino'), sort === 'name' ? [...hit].sort((a, b) => String(a.title || '').localeCompare(String(b.title || ''), LOCALE[LANG])) : hit));
    if (!list.length) out.push(h('button', { type: 'button', class: 'pnew', onclick: newOrdino }, icon('plus'), h('b', {}, T('Το πρώτο σου ordino')), h('small', {}, T('Γράψε call, τοποθεσία και πρόγραμμα, και στείλε στο συνεργείο ένα link.'))));
    else if (!hit.length) out.push(note('', T('Κανένα ordino με αυτό το όνομα.')));
    if (!EMBED) out.push(part(T('Περισσότερα'), 0, h('div', { class: 'pmore' }, more.map(([ic, name, what, go]) => h('button', { type: 'button', class: 'pm', onclick: go }, icon(ic), h('b', {}, name), h('small', {}, what))))));
    body.replaceChildren(...out.filter(Boolean)); if (first) replay(body, 'gl-first', 1000);
  };
  const more = [['eye', T('Παράδειγμα'), T('Ένα έτοιμο ordino'), () => { location.hash = '#demo'; }],
    isAdmin && ['stats', T('Στατιστικά'), T('Ποιος το άνοιξε'), () => { location.hash = '#admin'; }],
    ['people', T('Λογαριασμός'), T('Τα στοιχεία σου'), openAccount]].filter(Boolean);
  const first = profile && profile.name ? profile.name.trim().split(/\s+/)[0] : '';
  const fresh = btn(T('Νέο ordino'), newOrdino, { ic: 'plus', main: true, cls: 'pbig' });
  const tools = h('div', { class: 'ptools', hidden: true },
    h('label', { class: 'psearch' }, icon('search'), h('input', { type: 'search', placeholder: T('Αναζήτηση'), 'aria-label': T('Αναζήτηση'), oninput: e => { query = e.target.value; draw(); } })),
    seg([['day', T('Μέρα')], ['recent', T('Πρόσφατα')], ['name', T('Όνομα')]], sort, v => { sort = v; keep('sort', v); draw(); }, { label: T('Σειρά'), cls: 'fill' }),
    seg([['tiles', T('Κάρτες')], ['rows', T('Λίστα')]], shape, v => { shape = v; keep('shape', v); draw(); }, { label: T('Εμφάνιση'), cls: 'fill' }));
  view('home-page',
    head(EMBED ? null : langSwitch(), brand(), meButton()),
    h('main', { class: 'pwrap' },
      h('div', { class: 'phero' }, CHAT || !first ? null : h('p', { class: 'pkick', lang: /[Ͱ-Ͽ]/.test(first) ? 'el' : null }, T('Γεια σου, {n}').replace('{n}', () => first)), h('h1', {}, CHAT ? T('Διάλεξε ordino για να το στείλεις') : T('Τα ordino σου')),
        fresh),
      tools, body), foot());
  reload();
}

/* ---------- admin panel (RoarMe admins only; the database refuses everyone else) ---------- */
async function viewAdmin(){
  document.title = T('Στατιστικά · RoarSheet');
  const body = h('main', { class: 'pwrap adm' }, loading());
  view('home-page', head(h('a', { class: 'pill round', href: '#home', title: T('Πίσω'), 'aria-label': T('Πίσω') }, icon('back')), h('b', { class: 'mark' }, T('Στατιστικά')), btn(T('Ανανέωση'), () => viewAdmin(), { ic: 'reload', round: true })), body);
  let s;
  try { s = await rpc('roardino_admin_stats'); }
  catch { body.replaceChildren(note('', T('Δεν φόρτωσαν τα στατιστικά. Έλεγξε τη σύνδεση.'))); return; }
  const n = v => Number(v || 0).toLocaleString(LOCALE[LANG]);
  const when = t => {
    if (!t) return '–';
    const d = new Date(t), m = Math.round((Date.now() - d) / 60000);
    if (m < 1) return T('μόλις τώρα');
    if (m < 60) return m + T(' λεπτά πριν');
    if (m < 1440) return Math.round(m / 60) + T(' ώρες πριν');
    return d.toLocaleDateString(LOCALE[LANG], { day: 'numeric', month: 'short' }) + ' ' + d.toLocaleTimeString(LOCALE[LANG], { hour: '2-digit', minute: '2-digit' });
  };
  const Tt = s.totals || {};
  const tile = (v, l) => h('div', { class: 'sec adm-tile' }, h('b', {}, n(v)), h('span', {}, l));
  const max = Math.max(1, ...(s.days || []).map(d => d.opens));
  const bars = h('div', { class: 'sec adm-bars' }, (s.days || []).map(d => {
    const day = new Date(d.day + 'T12:00:00');
    return h('div', { class: 'adm-bar', title: `${day.toLocaleDateString(LOCALE[LANG], { weekday: 'short', day: 'numeric', month: 'short' })}: ${d.opens}` },
      h('i', { style: `height:${Math.max(3, d.opens / max * 100)}%` + (d.opens ? '' : ';opacity:.25') }, d.opens ? h('em', {}, d.opens) : null),
      h('span', {}, day.getDate()));
  }));
  const stat = (v, l) => h('div', { class: 'adm-stat' }, h('b', {}, n(v)), h('span', {}, l));
  const userTile = u => h('div', { class: 'sec adm-row' },
    h('div', { class: 'adm-who' }, h('span', { class: 'o-av' }, initials(u.name)),
      h('div', {}, h('b', {}, u.name || u.email), h('span', {}, [u.username && '@' + u.username, u.company, u.email].filter(Boolean).join(' · ')))),
    h('div', { class: 'adm-stats' }, stat(u.ordinos, T('ordino')), stat(u.published, T('σε link')), stat(u.sent, T('στάλθηκαν')), stat(u.opens, T('ανοίγματα')), stat(u.visitors, T('άτομα'))),
    h('div', { class: 'adm-when' }, T('Τελευταία κίνηση: ') + when(u.last)));
  const ordTile = o => h('div', { class: 'sec adm-row' },
    h('div', { class: 'adm-who' }, h('div', {},
      h('b', {}, o.title, o.label ? h('span', { class: 'adm-chip' }, o.label) : null),
      h('span', {}, [o.owner, o.day && fmtDate(o.day), o.published ? T('σε link από ') + when(o.published_at) : T('δεν έχει σταλεί link')].filter(Boolean).join(' · ')))),
    h('div', { class: 'adm-stats' }, stat(o.opens, T('ανοίγματα')), stat(o.visitors, T('άτομα')), stat(o.sent, T('στο chat'))),
    h('div', { class: 'adm-when' }, T('Άνοιξε τελευταία: ') + when(o.last_open)));
  body.replaceChildren(
    h('div', { class: 'adm-tiles' }, tile(Tt.users, T('χρήστες')), tile(Tt.ordinos, T('ordino')), tile(Tt.published, T('σε link')), tile(Tt.sent, T('στάλθηκαν στο chat')), tile(Tt.opens, T('ανοίγματα links')), tile(Tt.visitors, T('διαφορετικά άτομα'))),
    h('h3', { class: 'adm-h' }, T('Ανοίγματα, τελευταίες 14 μέρες')), bars,
    h('h3', { class: 'adm-h' }, T('Ανά χρήστη')),
    h('div', { class: 'adm-list' }, (s.users || []).length ? s.users.map(userTile) : h('div', { class: 'hint' }, T('Κανείς ακόμα.'))),
    h('h3', { class: 'adm-h' }, T('Ανά ordino')),
    h('div', { class: 'adm-list' }, (s.ordinos || []).length ? s.ordinos.map(ordTile) : h('div', { class: 'hint' }, T('Κανένα ordino ακόμα.'))),
    h('p', { class: 'hint mid-text' }, T('Από 26 Δεκ δεν κρατάμε τίποτα στο κινητό όποιου ανοίγει το link, οπότε κάθε άνοιγμα μετράει και ως άλλο άτομο.')));
}

/* ---------- editor ----------
   As in RoarRef: the groups on a rail, one panel at a time, and the call sheet itself beside it. On a phone the rail is a row of tabs
   under the bar and the eye shows the call sheet. */
const TABS = [['day', 'Μέρα', 'cal'], ['hours', 'Ώρες', 'clock'], ['place', 'Χώρος', 'pin'], ['plan', 'Πλάνο', 'plan'], ['people', 'Άτομα', 'people'], ['look', 'Όψη', 'look']];
function viewEditor(o){
  /* saving: every change counts up, a save runs one at a time and goes on until it has caught up */
  let edits = 0, saved = 0, running = null, timer = 0, asking = false, over = false;
  const state = h('small', { class: 'state', role: 'status' }, T('Αποθηκεύτηκε'));
  const say = (t, cls = '') => { state.textContent = t; state.className = 'state ' + cls; };
  const flush = () => {
    clearTimeout(timer);
    if (over || saved === edits) return Promise.resolve(true);
    if (asking) return Promise.resolve(false);
    return running ||= (async () => {
      try {
        while (saved < edits){ const n = edits; say(T('Αποθήκευση…'), 'busy'); await saveOrdino(o); saved = n; }
        say(T('Αποθηκεύτηκε')); return true;
      } catch (e){
        if (e && e.clash) clash(e.theirs); else { say(T('Δεν αποθηκεύτηκε, ξαναδοκιμάζω…'), 'bad'); timer = setTimeout(flush, 4000); }
        return false;
      } finally { running = null; }
    })();
  };
  const clash = async theirs => {
    asking = true; say(T('Δεν αποθηκεύτηκε'), 'bad');
    const mine = theirs
      ? await ask(T('Άλλαξε και από αλλού'), T('Αυτό το ordino αποθηκεύτηκε από άλλη συσκευή ή καρτέλα όσο το είχες ανοιχτό. Ποια εκδοχή κρατάμε;'), T('Τη δική μου'), { no: T('Την άλλη'), sticky: true })
      : await ask(T('Αυτό το ordino διαγράφηκε'), T('Το διέγραψαν από άλλη συσκευή ή καρτέλα. Θες να κρατήσεις αυτό που βλέπεις ως νέο;'), T('Κράτα το'), { no: T('Όχι'), sticky: true });
    asking = false;
    if (mine && theirs){ o.rev = theirs.rev; return flush(); }
    over = true;
    if (mine) try { const c = await createOrdino(o); location.hash = '#edit/' + c.id; return; } catch { over = false; timer = setTimeout(flush, 4000); return; }
    if (location.hash === '#edit/' + o.id) theirs ? viewEditor(theirs) : (location.hash = '#home');
  };
  const changed = () => { edits++; say(T('Αλλαγές…'), 'busy'); clearTimeout(timer); timer = setTimeout(flush, 900); draw(); };
  leaveEditor = flush;
  window.onbeforeunload = () => over || saved === edits ? undefined : (flush(), T('Αποθήκευση σε εξέλιξη'));
  window.onpagehide = document.onvisibilitychange = () => { if (document.hidden) flush(); }; // a phone leaves without asking

  const screen = h('div', { class: 'phone-scroll' });
  let frame = 0;
  const draw = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(() => { const top = screen.scrollTop; paintOrdino(screen, o, { interactive: false }); screen.scrollTop = top; title.textContent = o.project.title || T('Νέο ordino'); document.title = title.textContent + ' · RoarSheet'; }); };

  /* fields bound to an object */
  const txt = (obj, key, label, { area, type = 'text', ph = '', inputmode, after } = {}) => field(label,
    h(area ? 'textarea' : 'input', { class: 'input', type: area ? null : type, inputmode, min: type === 'number' ? '1' : null, value: String(obj[key] ?? ''), placeholder: ph,
      oninput: e => { obj[key] = type === 'number' ? Math.max(1, Math.round(+e.target.value) || 1) : e.target.value; changed(); if (after) after(); } }));
  const pick = (obj, key, label, options) => h('div', { class: 'field' }, h('span', {}, label), seg(options, obj[key], v => { obj[key] = v; changed(); }, { label, cls: 'fill' }));
  const tog = (obj, key, label) => h('label', { class: 'toggle' }, label, h('input', { type: 'checkbox', class: 'switch', checked: !!obj[key], onchange: e => { obj[key] = e.target.checked; changed(); } }));
  const two = (...x) => h('div', { class: 'two' }, x);
  const sec = (title, ...body) => h('section', { class: 'sec' }, h('h3', {}, title), body);
  // a section of the call sheet: its switch shows it to the crew or hides it, with everything in it
  const part = (key, ...body) => {
    const b = o.blocks.find(x => x.key === key), name = T(BLOCK_DEFS[key]);
    const el = h('section', { class: 'sec' + (b.on ? '' : ' shut') },
      h('label', { class: 'sec-h' }, h('h3', {}, name), h('small', {}, T('κρυφό')), h('input', { type: 'checkbox', class: 'switch', checked: b.on, 'aria-label': name + ': ' + T('Φαίνεται στο ordino'),
        onchange: e => { b.on = e.target.checked; el.classList.toggle('shut', !b.on); if (b.on) replay(el, 'gl-in', 700); changed(); } })),
      h('div', { class: 'sec-b' }, body));
    return el;
  };
  function rows(key, cols, add){
    const wrap = h('div', { class: 'list' });
    const line = (row, i) => h('div', { class: 'li', style: `--cols:${cols.map(c => c.w || 'minmax(0,1fr)').join(' ')}` },
      cols.map(c => h('input', { class: 'input', type: c.type || 'text', value: row[c.key] || '', placeholder: c.ph, 'aria-label': c.ph, inputmode: c.inputmode, oninput: e => { row[c.key] = e.target.value; changed(); } })),
      h('div', { class: 'tools' },
        btn(T('Πάνω'), () => { [o[key][i - 1], o[key][i]] = [o[key][i], o[key][i - 1]]; paint(); changed(); replay(wrap.children[i - 1], 'gl-drop', 450); }, { ic: 'up', round: true, disabled: i === 0 }),
        btn(T('Αφαίρεση'), () => { o[key].splice(i, 1); paint(); changed(); }, { ic: 'x', round: true, danger: true })));
    const paint = () => wrap.replaceChildren(...o[key].map(line), btn(add, () => {
      o[key].push(Object.fromEntries(cols.map(c => [c.key, '']))); paint(); changed();
      const last = wrap.children[o[key].length - 1]; replay(last, 'gl-drop', 450); last.querySelector('input').focus();
    }, { ic: 'plus', cls: 'small mid' }));
    paint();
    return wrap;
  }
  function picture(label, key, max, type){
    const file = h('input', { type: 'file', accept: 'image/*', hidden: true, onchange: async e => {
      const f = e.target.files[0]; e.target.value = ''; if (!f) return;
      try {
        o.project[key] = await readImage(f, max, type);
        if (key === 'cover') o.project.thumb = await shrinkDataUrl(o.project.cover, 520, .7, 'image/jpeg'); // the small one for Home
        paint(); changed();
      } catch { toast(T('Η εικόνα δεν διαβάστηκε')); }
    } });
    const thumb = h('button', { type: 'button', class: 'pic-in ' + key, onclick: () => file.click() }), off = btn(T('Αφαίρεση'), () => { o.project[key] = ''; if (key === 'cover') o.project.thumb = ''; paint(); changed(); }, { cls: 'small', danger: true });
    const paint = () => { const src = o.project[key]; thumb.style.backgroundImage = src ? `url("${src}")` : ''; thumb.classList.toggle('has', !!src); thumb.replaceChildren(icon(src ? 'pen' : 'plus'), h('span', {}, src ? T('Αλλαγή') : T('Επιλογή'))); off.hidden = !src; };
    paint();
    return h('div', { class: 'field' }, h('span', {}, label), thumb, off, file);
  }
  const range = (label, key, min, max, step) => field(label, h('input', { class: 'range', type: 'range', min, max, step, value: String(o.project.coverPos[key]), oninput: e => { o.project.coverPos[key] = +e.target.value; changed(); } }));

  /* the place: its spot is found from the address (weather, sun), unless the Maps link already says it */
  const place = () => {
    const spot = t => { where.textContent = t; };
    const where = h('p', { class: 'hint' }, o.loc.lat ? T('Καιρός και δύση για 📍 ') + o.loc.lat + ', ' + o.loc.lon : T('Γράψε διεύθυνση για καιρό και ώρα δύσης.'));
    const mapNote = () => !o.loc.link ? T('Directions και Open in Maps εμφανίζονται μόνο με link Google Maps.') : !mapsLink(o.loc) ? T('Αυτό δεν είναι link του Google Maps.') : T('Directions και Open in Maps ανοίγουν ακριβώς στο σημείο του link.');
    const mapHint = h('p', { class: 'hint' }, mapNote());
    let wait = 0, asked = 0;
    const find = () => {
      clearTimeout(wait); const n = ++asked;
      if (coordsOf(o.loc.link)) return;
      const q = [o.loc.address, o.loc.name].filter(Boolean).join(', ');
      const none = t => { if (o.loc.lat){ o.loc.lat = o.loc.lon = ''; changed(); } spot(t); }; // no weather of the place that was here before
      if (!q) return none(T('Γράψε διεύθυνση για καιρό και ώρα δύσης.'));
      wait = setTimeout(async () => {
        spot(T('Αναζήτηση τοποθεσίας…'));
        try {
          const r = await geocode(q) || (o.loc.address && await geocode(o.loc.address));
          if (n !== asked) return; // something newer was typed meanwhile
          if (r){ o.loc.lat = r.lat; o.loc.lon = r.lon; spot(T('Καιρός και δύση για 📍 ') + r.label); changed(); }
          else none(T('Δεν βρέθηκε για τον καιρό. Γράψε οδό, αριθμό και πόλη, ή βάλε το μεγάλο link Google Maps.'));
        } catch { if (n === asked) spot(T('Δεν υπάρχει σύνδεση για αναζήτηση.')); }
      }, 900);
    };
    const link = h('input', { class: 'input', type: 'url', inputmode: 'url', value: o.loc.link, placeholder: 'https://maps.app.goo.gl/…', oninput: e => {
      o.loc.link = e.target.value.trim();
      const c = coordsOf(o.loc.link);
      if (c){ asked++; clearTimeout(wait); o.loc.lat = c.lat; o.loc.lon = c.lon; spot(T('Καιρός και δύση για 📍 ') + c.lat + ', ' + c.lon); }
      mapHint.textContent = mapNote(); changed(); if (!c) find();
    } });
    return [
      part('location',
        two(txt(o.loc, 'name', T('Όνομα χώρου'), { ph: T('π.χ. Boulevart Studios'), after: find }), txt(o.loc, 'address', T('Διεύθυνση'), { ph: T('Οδός, αριθμός, πόλη'), after: find })),
        field('Link Google Maps', link), mapHint,
        two(txt(o.loc, 'contact', T('Υπεύθυνος χώρου')), txt(o.loc, 'phone', T('Τηλέφωνο'), { type: 'tel', inputmode: 'tel' })),
        two(txt(o.loc, 'parking', 'Parking', { area: true, ph: T('Πού παρκάρουμε, οδηγίες πρόσβασης…') }), txt(o.loc, 'hospital', T('Πλησιέστερο νοσοκομείο'), { area: true, ph: T('Όνομα, διεύθυνση, τηλέφωνο') })),
        h('div', { class: 'field' }, h('span', {}, T('Κι άλλοι χώροι')), h('p', { class: 'hint' }, T('Κι άλλοι χώροι της μέρας (π.χ. parking, base, catering). Το καθένα βγαίνει με δικό του Directions.')),
          rows('extraLocs', [{ key: 'name', ph: T('Όνομα') }, { key: 'address', ph: T('Διεύθυνση') }, { key: 'link', ph: 'Link Google Maps', type: 'url' }], T('Τοποθεσία')))),
      sec(T('Καιρός και φως'), two(tog(o.details, 'weather', T('Καιρός')), tog(o.details, 'sun', T('Ανατολή / Δύση'))), where)];
  };
  const colours = () => {
    const own = h('input', { type: 'color', value: o.look.accent, 'aria-label': T('Δικό σου χρώμα'), oninput: e => set(e.target.value) });
    const sw = ACCENTS.map(c => h('button', { type: 'button', class: 'sw', style: `background:${c}`, 'aria-label': c, onclick: e => { set(c); replay(e.currentTarget, 'gl-pop', 520); } }));
    const mark = () => { sw.forEach((s, i) => s.setAttribute('aria-pressed', String(ACCENTS[i].toLowerCase() === o.look.accent.toLowerCase()))); own.value = o.look.accent; };
    const set = c => { o.look.accent = c; mark(); changed(); };
    mark();
    return h('div', { class: 'field' }, h('span', {}, T('Χρώμα')), h('div', { class: 'swatches' }, sw, h('label', { class: 'sw pick' }, own)));
  };
  const order = () => {
    const wrap = h('div', { class: 'list' });
    const move = (i, d) => { [o.blocks[i], o.blocks[i + d]] = [o.blocks[i + d], o.blocks[i]]; paint(); changed(); replay(wrap.children[i + d], 'gl-drop', 450); };
    const paint = () => wrap.replaceChildren(...o.blocks.map((b, i) => h('div', { class: 'li one' + (b.on ? '' : ' dim') },
      h('input', { class: 'input', value: b.title, placeholder: T(BLOCK_DEFS[b.key]), 'aria-label': T('Τίτλος ενότητας'), oninput: e => { b.title = e.target.value; changed(); } }),
      h('div', { class: 'tools' }, btn(T('Πάνω'), () => move(i, -1), { ic: 'up', round: true, disabled: i === 0 }), btn(T('Κάτω'), () => move(i, 1), { ic: 'down', round: true, disabled: i === o.blocks.length - 1 })))));
    paint(); return wrap;
  };
  const time = (key, ph) => ({ key, ph, type: 'time', w: '132px' });
  const PANELS = {
    day: () => [
      sec('Project', two(txt(o.project, 'artist', T('Πελάτης / Καλλιτέχνης'), { ph: T('π.χ. Disney') }), txt(o.project, 'title', T('Τίτλος project'), { ph: T('π.χ. The Lion King') })),
        two(txt(o.project, 'company', T('Εταιρεία (υπογραφή στο τέλος)'), { ph: T('π.χ. THEMADLIONS') }), pick(o.look, 'lang', T('Γλώσσα του ordino'), [['en', 'English'], ['el', 'Ελληνικά']])),
        h('p', { class: 'hint' }, T('Οι τίτλοι, η ημερομηνία και ο καιρός που βλέπει το συνεργείο.'))),
      sec(T('Η μέρα'), two(txt(o.day, 'date', T('Ημερομηνία'), { type: 'date' }), txt(o.day, 'label', T('Επικεφαλίδα'), { ph: T('GENERAL ORDINO') })),
        two(two(txt(o.day, 'index', T('Ημέρα'), { type: 'number', inputmode: 'numeric' }), txt(o.day, 'count', T('από'), { type: 'number', inputmode: 'numeric' })), txt(o.day, 'unit', 'Unit', { ph: 'Main unit' })))],
    hours: () => [
      sec('Call', h('div', { class: 'three' }, txt(o.day, 'callTime', 'General call', { type: 'time' }), txt(o, 'lunch', T('Break / Φαγητό'), { type: 'time' }), txt(o.day, 'wrapTime', T('Εκτιμώμενο wrap'), { type: 'time' })),
        txt(o, 'tagline', T('Γραμμή κάτω από το call'), { ph: T('π.χ. Φροντίστε για ζεστά ρούχα.') }), h('p', { class: 'hint' }, T('Ό,τι συμπληρώνεις φαίνεται στο ordino, ό,τι αφήνεις κενό δεν φαίνεται.'))),
      part('groupcalls', rows('groupCalls', [time('time', T('Ώρα')), { key: 'who', ph: T('Ποιος / ομάδα') }], T('Ομάδα')))],
    place,
    plan: () => [
      part('program', rows('program', [time('from', T('Από')), time('to', T('Έως')), { key: 'what', ph: T('Τι γίνεται') }], T('Γραμμή'))),
      part('scenes', rows('scenes', [{ key: 'num', ph: T('Σκ.'), w: '70px' }, { key: 'desc', ph: T('Περιγραφή') }, { key: 'meta', ph: T('INT/EXT · Μέρα') }], T('Σκηνή'))),
      part('note', txt(o, 'notes', T('Σημείωση'), { area: true, ph: T('Πληροφορίες, τηλέφωνα επικοινωνίας… (τα τηλέφωνα γίνονται κλικ)') }))],
    people: () => [
      part('cast', rows('cast', [{ key: 'name', ph: T('Όνομα') }, { key: 'role', ph: T('Ρόλος') }, time('time', 'Call')], T('Ηθοποιός'))),
      part('crew', rows('crew', [{ key: 'name', ph: T('Όνομα') }, { key: 'role', ph: T('Θέση') }, time('time', 'Call')], T('Μέλος'))),
      part('contacts', rows('contacts', [{ key: 'name', ph: T('Όνομα') }, { key: 'role', ph: T('Θέση') }, { key: 'phone', ph: T('Τηλέφωνο'), type: 'tel', inputmode: 'tel' }], T('Επαφή')))],
    look: () => [
      sec(T('Στυλ'), pick(o.look, 'theme', T('Θέμα'), [['dark', 'Dark'], ['glass', 'Glass'], ['light', 'Light']]), colours(),
        two(pick(o.look, 'header', T('Κεφαλίδα'), [['centred', T('Κέντρο')], ['left', T('Αριστερά')]]), pick(o.look, 'size', T('Μέγεθος γραμμάτων'), [['normal', T('Κανονικό')], ['small', T('Μικρό')]]))),
      sec(T('Εικόνες'), two(picture(T('Φωτογραφία cover'), 'cover', 1400, 'image/jpeg'), picture(T('Λογότυπο'), 'logo', 400, 'image/png')),
        tog(o.details, 'cover', T('Δείξε τη φωτογραφία cover')),
        two(range(T('Θέση οριζόντια'), 'x', 0, 100, 1), range(T('Θέση κάθετα'), 'y', 0, 100, 1)), two(range('Zoom', 'z', 1, 2.5, .05), range(T('Σκοτείνιασμα'), 'o', 0, .85, .05))),
      sec(T('Σειρά ενοτήτων'), h('p', { class: 'hint' }, T('Άλλαξε τη σειρά με τα βελάκια και, αν θες, δώσε δικό σου τίτλο.')), order())],
  };

  let tab = kept('tab', 'day'); if (!PANELS[tab]) tab = 'day';
  const panel = h('div', { class: 'panel', role: 'tabpanel' });
  const rail = h('nav', { class: 'rail', role: 'tablist', 'aria-label': T('Επεξεργασία') });
  const marks = TABS.map(([k, name, ic]) => h('button', { type: 'button', role: 'tab', onclick: () => show(k), onkeydown: e => {
    const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!d) return;
    e.preventDefault(); const i = (TABS.findIndex(x => x[0] === tab) + d + TABS.length) % TABS.length; show(TABS[i][0]); marks[i].focus();
  } }, icon(ic), h('span', {}, T(name))));
  rail.append(...marks);
  const travel = lens(rail);
  const show = (k, still) => {
    tab = k; keep('tab', k); marks.forEach((b, i) => { const on = TABS[i][0] === k; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; });
    panel.replaceChildren(...PANELS[k]()); panel.scrollTop = 0; travel(); preview(false); if (!still) replay(panel, 'gl-in', 700);
  };
  const work = h('main', { class: 'work' }, rail, panel, h('aside', { class: 'stage' }, h('div', { class: 'phone' }, screen), h('small', {}, T('Έτσι θα το δουν στο κινητό'))));
  const eye = btn(T('Προεπισκόπηση'), () => preview(!work.classList.contains('see')), { ic: 'eye', round: true, cls: 'eye' });
  const preview = on => { if (work.classList.contains('see') === on) return; work.classList.toggle('see', on); eye.setAttribute('aria-pressed', String(on)); window.scrollTo(0, 0); replay(on ? work.querySelector('.stage') : panel, 'gl-in', 700); };
  const title = h('b', { class: 'etitle' });
  const sendIt = async e => { const b = e.currentTarget; b.disabled = true; if (await flush()) CHAT ? await sendToChat(o) : await openShare(o); else if (!asking) CHAT ? toast(T('Δεν στάλθηκε. Δοκίμασε ξανά.')) : await openShare(o, true); b.disabled = false; };
  view('edit-page',
    head([h('a', { class: 'pill round', href: BASE + '#home', title: T('Πίσω'), 'aria-label': T('Πίσω') }, icon('back')), eye, brand()], h('div', { class: 'ename' }, title, state), [
      btn(T('Αντίγραφο'), async e => {
        const b = e.currentTarget; b.disabled = true;
        if (await flush()) try { const c = await duplicateOrdino(o); toast(T('Έγινε αντίγραφο, τώρα είσαι σε αυτό')); location.hash = '#edit/' + c.id; } catch { toast(T('Δεν έγινε αντίγραφο')); }
        b.disabled = false;
      }, { ic: 'dup', round: true }),
      btn(CHAT ? T('Στείλε στη συνομιλία') : T('Αποστολή link'), sendIt, { ic: 'share', main: true, cls: 'go', 'aria-label': CHAT ? T('Στείλε στη συνομιλία') : T('Αποστολή link') })]),
    work);
  show(tab, true); draw();
}

/* ---------- the link ---------- */
async function openShare(o, offline){
  const had = !!o.token, status = h('p', {}, had ? T('Ενημερώνω το ίδιο link με τις αλλαγές σου…') : T('Φτιάχνω το link…'));
  const input = h('input', { class: 'input link', readonly: true, 'aria-label': 'Link', onfocus: e => e.target.select() });
  const copy = async () => { try { await navigator.clipboard.writeText(input.value); } catch { input.select(); document.execCommand('copy'); } toast(T('Αντιγράφηκε')); };
  const open = h('a', { class: 'pill', target: '_blank', rel: 'noopener' }, T('Άνοιγμα'));
  const body = h('div', { class: 'stack' }, loading(T('Ανέβασμα…')), status);
  const close = openWindow(T('Στείλε το ordino'), body, { key: 'share' });
  try {
    if (offline) throw 0;
    input.value = await publishOrdino(o);
    status.textContent = had ? T('Έτοιμο. Το link είναι το ίδιο, όποιος το ανοίξει βλέπει πια τις αλλαγές.')
      : T('Όποιος έχει το link βλέπει το ordino στο κινητό του, χωρίς λογαριασμό. Αν αλλάξεις κάτι, πάτα ξανά «Αποστολή link»: το ίδιο link ενημερώνεται.');
  } catch {
    input.value = await buildShareUrl(o);
    status.textContent = T('Δεν υπήρχε σύνδεση με τον server, οπότε έφτιαξα link που κουβαλάει όλο το ordino μέσα του. Δουλεύει κανονικά, αλλά δεν ενημερώνεται αν αλλάξεις κάτι. Όταν επανέλθει η σύνδεση, πάτα ξανά «Αποστολή link».');
  }
  open.href = input.value;
  const share = navigator.share && btn(T('Κοινοποίηση'), () => navigator.share({ title: o.project.title || T('Ordino'), text: [o.day.label || T('Ordino'), o.project.title, 'Call ' + o.day.callTime].filter(Boolean).join(' · '), url: input.value }).catch(() => {}), { ic: 'share' });
  body.replaceChildren(input, btn(T('Αντιγραφή'), copy, { main: true, cls: 'wide', ic: 'dup' }), h('div', { class: share ? 'two' : 'stack' }, share, open), status, btn(T('Κλείσιμο'), () => close(), { cls: 'wide' }));
  replay(body, 'gl-in', 700);
}

route();
