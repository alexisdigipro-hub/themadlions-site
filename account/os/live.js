// The person's own data, read and written with their session. The queries are the ones ../index.html uses.
const SB_URL = 'https://bzmjhbnwhdwmncxkqkdl.supabase.co', SB_KEY = 'sb_publishable_7mQ3e0NH5lCmdoIKx2-FUA_EgCoXx9X'
const sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: 'roar-account' } })
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';')
const day = (n, h = 0) => { const d = new Date(); d.setHours(h, 0, 0, 0); d.setDate(d.getDate() + n); return d }
const two = n => String(n).padStart(2, '0')
const key = d => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`
const hm = d => two(d.getHours()) + ':' + two(d.getMinutes())
const when = d => key(d) === key(new Date()) ? 'Σήμερα' : key(d) === key(day(1)) ? 'Αύριο' : key(d) === key(day(-1)) ? 'Χθες' : d.toLocaleDateString('el-GR', { weekday: 'short', day: 'numeric', month: 'short' })
const hex = (c, d = '#8e8e93') => /^#[0-9a-f]{3,8}$/i.test(c || '') ? c : d
const web = u => /^https?:\/\//i.test(u || '') ? u : ''
const COLORS = ['#ff3b2f', '#ff9f0a', '#ffd60a', '#30d158', '#64d2ff', '#0a84ff', '#bf5af2', '#ff375f', '#a2845e', '#8e8e93']

const EMPTY = () => ({ user: null, projects: [], events: [], tasks: [], people: [], news: [], scripts: [], lists: [], names: {}, sessions: null, mfa: null })
let DB = EMPTY()
const ok = ({ data, error }) => { if (error) throw error; return data }

const LIVE = {
  // 'out' (nobody signed in), 'mfa' (the 6-digit code is missing) or 'in'
  async session() {
    const { data: { session } } = await sb.auth.getSession(); if (!session) return 'out'
    const { data: a } = await sb.auth.mfa.getAuthenticatorAssuranceLevel()
    if (a && a.nextLevel === 'aal2' && a.currentLevel !== 'aal2') return 'mfa'
    if (DB.user?.id !== session.user.id) DB.user = { id: session.user.id, email: session.user.email, name: session.user.email, handle: '' }
    return 'in'
  },
  async signIn(email, password) { const { error } = await sb.auth.signInWithPassword({ email, password }); if (error) throw new Error(/invalid/i.test(error.message) ? 'Λάθος email ή κωδικός.' : error.message) },
  async code(v) {
    const f = (ok(await sb.auth.mfa.listFactors()).totp || []).find(x => x.status === 'verified')
    const { error } = await sb.auth.mfa.challengeAndVerify({ factorId: f.id, code: v.replace(/\s/g, '') }); if (error) throw new Error('Λάθος κωδικός. Δοκίμασε τον επόμενο.')
  },
  // RoarList's own session goes too, so nothing stays open on a shared computer
  async signOut() { await ONE.close().catch(() => {}); await sb.auth.signOut({ scope: 'local' }); DB = EMPTY() },
  async profile() {
    const p = ok(await sb.from('roar_people').select('username, display_name, avatar_url').eq('id', DB.user.id).maybeSingle()); DB.user.has = !!p
    if (p) Object.assign(DB.user, { name: p.display_name || p.username || DB.user.email, display: p.display_name || '', handle: p.username || '', pic: web(p.avatar_url) })
  },
  async projects() {
    const [ps, ms, its] = (await Promise.all([sb.from('roar_projects').select('*').order('updated_at', { ascending: false }), sb.from('roar_project_members').select('*'), sb.from('roar_project_items').select('*').order('created_at')])).map(ok)
    DB.projects = ps.filter(p => !p.archived).map(p => ({ id: p.id, owner: p.owner, name: p.name, color: hex(p.color, COLORS[0]), people: [...new Set([p.owner, ...ms.filter(m => m.project_id === p.id).map(m => m.user_id)])], items: its.filter(i => i.project_id === p.id) }))
    await LIVE.names(DB.projects.flatMap(p => p.people))
  },
  async names(ids) {
    const miss = [...new Set(ids)].filter(i => i && !DB.names[i]); if (!miss.length) return
    ok(await sb.from('roar_people').select('id, username, display_name').in('id', miss)).forEach(p => DB.names[p.id] = p.display_name || p.username || '')
  },
  async events(month = new Date()) { // around today and around the month on screen
    const t = [Date.now(), +month], from = new Date(Math.min(...t)), to = new Date(Math.max(...t)); from.setDate(from.getDate() - 45); to.setDate(to.getDate() + 75)
    DB.events = ok(await sb.from('roar_calendar_events').select('*').is('deleted_at', null).gte('starts_at', from.toISOString()).lte('starts_at', to.toISOString()).order('starts_at'))
      .map(e => ({ id: e.id, own: e.owner === DB.user.id, t: e.title, all: e.all_day, at: e.all_day ? new Date(e.starts_at.slice(0, 10) + 'T00:00:00') : new Date(e.starts_at), end: e.ends_at && !e.all_day ? new Date(e.ends_at) : null, where: e.location || '', p: e.project_id, src: e.source }))
  },
  async tasks() {
    const me = DB.user.id, l = ok(await sb.from('roar_tasks').select('id, created_by, assignee, title, due, status, created_at, project_id').order('created_at', { ascending: false }).limit(500))
    await LIVE.names(l.flatMap(t => [t.created_by, t.assignee]))
    DB.tasks = l.filter(t => t.status !== 'declined').map(t => ({ id: t.id, t: t.title, due: t.due ? new Date(t.due + 'T00:00:00') : null, p: t.project_id, done: t.status === 'done', ask: t.status === 'pending' && t.assignee === me, by: t.created_by !== me ? DB.names[t.created_by] : '', to: t.assignee !== me ? DB.names[t.assignee] : '' }))
      .sort((a, b) => (a.due ? +a.due : 9e15) - (b.due ? +b.due : 9e15))
  },
  async people() { // the contacts RoarMail syncs
    const r = ok(await sb.from('roarmail_sync').select('c:data->tables->contacts').eq('user_id', DB.user.id).maybeSingle())
    DB.people = (Array.isArray(r?.c) ? r.c : []).filter(c => !c.blocked && c.email).sort((a, b) => ((b.vip || 0) - (a.vip || 0)) || ((b.use_count || 0) - (a.use_count || 0)) || String(a.name || a.email).localeCompare(String(b.name || b.email), 'el'))
      .map(c => ({ n: String(c.name || c.email), email: String(c.email), r: [c.title, c.company].filter(Boolean).join(', '), tel: c.phone || '', vip: !!c.vip }))
  },
  async news() { DB.news = ok(await sb.from('roar_notifications').select('id, app, title, body, url, created_at, read_at').order('created_at', { ascending: false }).limit(100)).map(n => ({ id: n.id, app: n.app, t: n.title, b: n.body || '', url: web(n.url), at: new Date(n.created_at), read: !!n.read_at })) },
  async files() {
    const [s, l] = await Promise.all([sb.from('roarwriter_scripts').select('id, title, updated_at').order('updated_at', { ascending: false }).limit(200), sb.from('roarlist_projects').select('id, title:data->>title, updated_at').eq('owner', DB.user.id).order('updated_at', { ascending: false }).limit(200)])
    DB.scripts = ok(s); DB.lists = ok(l)
  },
  async security() {
    const [s, f] = await Promise.all([sb.rpc('roar_my_sessions'), sb.auth.mfa.listFactors()])
    DB.sessions = ok(s) || []; DB.mfa = (f.data?.totp || []).some(x => x.status === 'verified')
  },
  // everything the desktop needs. One part that fails doesn't stop the others: their names come back
  async all() {
    await LIVE.profile().catch(() => {})
    const parts = { 'τα projects': LIVE.projects, 'το ημερολόγιο': LIVE.events, 'τα tasks': LIVE.tasks, 'οι επαφές': LIVE.people, 'οι ειδοποιήσεις': LIVE.news, 'τα αρχεία των apps': LIVE.files }
    const r = await Promise.allSettled(Object.values(parts).map(f => f()))
    return Object.keys(parts).filter((_, i) => r[i].status === 'rejected')
  },
  tick: async (id, done) => ok(await sb.from('roar_tasks').update({ status: done ? 'done' : 'open' }).eq('id', id)),
  answer: async (id, yes) => ok(await sb.from('roar_tasks').update({ status: yes ? 'open' : 'declined' }).eq('id', id)),
  addTask: async (title, due, p) => ok(await sb.from('roar_tasks').insert({ title, assignee: DB.user.id, due: due || null, project_id: p || null })),
  async saveEvent(id, f) {
    const at = t => new Date(`${f.d}T${t}:00`), s = at(f.from || '10:00'), e = at(f.to || f.from || '10:00'); if (e < s) e.setDate(e.getDate() + 1) // a shoot that ends after midnight
    const row = { title: f.t, all_day: !!f.all, starts_at: f.all ? f.d + 'T00:00:00Z' : s.toISOString(), ends_at: f.all ? null : e.toISOString(), location: f.where || null, project_id: f.p || null }
    ok(await (id ? sb.from('roar_calendar_events').update(row).eq('id', id) : sb.from('roar_calendar_events').insert({ ...row, source: 'manual' })))
  },
  // kept a while as cancelled, so the calendars that subscribe take it off too
  dropEvent: async id => ok(await sb.from('roar_calendar_events').update({ deleted_at: new Date().toISOString() }).eq('id', id)),
  addProject: async name => ok(await sb.from('roar_projects').insert({ name, color: COLORS[DB.projects.length % COLORS.length] }).select('id').single()).id,
  read: async id => { const q = sb.from('roar_notifications').update({ read_at: new Date().toISOString() }); ok(await (id ? q.eq('id', id) : q.is('read_at', null))) },
  async saveProfile(display_name, u) {
    const username = u.trim().toLowerCase().replace(/[\s.-]+/g, '_').replace(/[^a-z0-9_]/g, '').slice(0, 24)
    if (username.length < 3) throw new Error('Το username θέλει 3 έως 24 λατινικά γράμματα, αριθμούς ή _.')
    const row = { display_name: display_name.trim().slice(0, 60), username }
    const { error } = await (DB.user.has ? sb.from('roar_profiles').update(row).eq('id', DB.user.id) : sb.from('roar_profiles').insert({ id: DB.user.id, ...row }))
    if (error) throw new Error(/roar_profiles_username/i.test(error.message) ? 'Αυτό το username υπάρχει ήδη.' : error.message)
  },
  async password(p) { if (p.length < 8) throw new Error('Ο κωδικός θέλει τουλάχιστον 8 χαρακτήρες.'); ok(await sb.auth.updateUser({ password: p })) },
  endSession: async sid => ok(await sb.rpc('roar_end_session', { sid }))
}
// One sign-in: the apps that open in a window take it from here (Alex, 30 Dec 2026).
// RoarWriter and Roardino App are handed the short-lived access token, never the refresh token, as RoarSet does.
// RoarList keeps a session of its own (its key, its refresh token), made through roar-connect with nothing to press.
const ONE = {
  WRITER: 'https://alexisdigipro-hub.github.io',
  async hand(id, win) {
    const { data: { session: s } } = await sb.auth.getSession(); if (!s || !win || await LIVE.session() !== 'in') return // not before the two-step code
    if (id === 'roarwriter') win.postMessage({ rs: 1, type: 'session', session: { access_token: s.access_token, expires_at: s.expires_at, user: s.user } }, ONE.WRITER)
    if (id === 'roardino') win.postMessage({ type: 'roardino:session', access_token: s.access_token }, location.origin)
  },
  client: null, busy: null,
  list() { return ONE.client ||= window.supabase.createClient(SB_URL, SB_KEY, { auth: { storageKey: 'roarlist-auth', persistSession: true, autoRefreshToken: false, detectSessionInUrl: false } }) },
  // 'ok', or 'other' when RoarList is signed in as someone else: that one is left as it is
  open() { return ONE.busy ||= ONE.make().finally(() => { ONE.busy = null }) },
  async make() {
    const c = ONE.list(), { data: { session: had } } = await c.auth.getSession()
    if (had) return had.user.id === DB.user.id ? 'ok' : 'other'
    const { data: { session: s } } = await sb.auth.getSession()
    const call = async (body, token) => { const r = await fetch(SB_URL + '/functions/v1/roar-connect', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: SB_KEY, ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: JSON.stringify(body) }), j = await r.json().catch(() => ({})); if (!r.ok || j.error) throw new Error(j.error || 'HTTP ' + r.status); return j }
    if (await LIVE.session() !== 'in') throw new Error('two-step')
    const a = await call({ do: 'start', app: 'roarlist' })
    await call({ do: 'allow', code: a.code }, s.access_token)
    const t = await call({ do: 'poll', code: a.code, secret: a.secret }); if (!t.token_hash) throw new Error('no sign-in')
    ok(await c.auth.verifyOtp({ type: 'magiclink', token_hash: t.token_hash })); return 'ok'
  },
  async close() { const c = ONE.list(), { data: { session: s } } = await c.auth.getSession(); if (s && s.user.id === DB.user?.id) await c.auth.signOut({ scope: 'local' }) }
}
const WALLS = [['desert', 'writer-slide', 'Έρημος', '18% 50%'], ['salt', 'ordino-slide', 'Αλυκή', '45% 50%'], ['house', '3d', 'Σπίτι στη θάλασσα', '66% 50%'], ['sea', 'photos-slide', 'Φωτογραφίες', '75% 50%'], ['balconies', 'list-slide', 'Μπαλκόνια', '35% 50%'], ['night', 'me-slide', 'Νύχτα', '45% 50%'], ['cats', 'morph-slide', 'Γάτες', '12% 50%']].map(([id, f, n, pos]) => ({ id, src: `../../lab/photos/${f}.webp`, n, pos }))
