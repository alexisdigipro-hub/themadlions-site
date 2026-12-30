// Each app: n name, u a page that opens in its own tab, frame a page of this site that opens in a window,
// or draw(state) for what the account itself shows. The same HTML serves a window and a phone screen.
const P = id => DB.projects.find(p => p.id === id)
const tint = s => ['#b5527a', '#c96a1b', '#2f6f73', '#4a5bc7', '#8a4fb0', '#3d7a3a'][[...String(s)].reduce((a, c) => a + c.charCodeAt(0), 0) % 6]
const face = (n, s = '') => `<i class="face ${s}" style="background:${tint(n)}">${esc(String(n || '?').trim().split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase())}</i>`
const me = s => DB.user?.pic ? `<img class="face ${s}" src="${esc(DB.user.pic)}" alt="">` : face(DB.user?.name || 'R', s)
const dot = id => `<i class="dot" style="background:${P(id)?.color || '#889'}"></i>`
const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`
const G = {
  tasks: '<path d="M4 6.5l1.5 1.5L8 5M4 15.500l1.5 1.5L8 14M12 7h8M12 16h8"/>',
  people: '<circle cx="12" cy="9" r="3.600"/><path d="M4.500 20c.8-3.800 3.800-5.600 7.500-5.600s6.700 1.800 7.500 5.600"/>',
  projects: '<path d="M3.500 7.500a2 2 0 012-2h4l2 2.300h7a2 2 0 012 2V17a2 2 0 01-2 2h-13a2 2 0 01-2-2z"/>',
  settings: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  news: '<path d="M6 16.500V11a6 6 0 0112 0v5.500l1.500 1.500h-15zM10 20.500h4"/>',
  all: '<g fill="currentColor" stroke="none"><rect x="4" y="4" width="4.200" height="4.200" rx="1.200"/><rect x="9.900" y="4" width="4.200" height="4.200" rx="1.200"/><rect x="15.800" y="4" width="4.200" height="4.200" rx="1.200"/><rect x="4" y="9.900" width="4.200" height="4.200" rx="1.200"/><rect x="9.900" y="9.900" width="4.200" height="4.200" rx="1.200"/><rect x="15.800" y="9.900" width="4.200" height="4.200" rx="1.200"/><rect x="4" y="15.800" width="4.200" height="4.200" rx="1.200"/><rect x="9.900" y="15.800" width="4.200" height="4.200" rx="1.200"/><rect x="15.800" y="15.800" width="4.200" height="4.200" rx="1.200"/></g>',
  search: '<circle cx="11" cy="11" r="6"/><path d="M15.500 15.500L20 20"/>', send: '<path d="M12 19V5M6 11l6-6 6 6"/>', back: '<path d="M15 5l-7 7 7 7"/>',
  phone: '<rect x="7" y="3" width="10" height="18" rx="2.500"/><path d="M11 18h2"/>'
}
const split = (s, list, detail) => `<div class="split ${s.det ? 'det' : ''}"><aside>${list}</aside><section><button class="bk" data-do="undet">${svg(G.back)}Πίσω</button>${detail}</section></div>`
const span = e => e.all ? 'Όλη μέρα' : hm(e.at) + (e.end && +e.end !== +e.at ? ' έως ' + hm(e.end) : '')
const evRow = e => `<button class="ev" data-ev="${e.id}"><i style="background:${P(e.p)?.color || '#889'}"></i><span><b>${esc(e.t)}</b><span>${span(e)}${e.where ? ', ' + esc(e.where) : ''}</span></span></button>`
const taskRow = t => `<label class="task ${t.done ? 'done' : ''}"><input type="checkbox" data-tick="${t.id}" ${t.done ? 'checked' : ''}><span><b>${esc(t.t)}</b><small>${[t.due ? when(t.due) : '', P(t.p) ? esc(P(t.p).name) : '', t.by ? 'από ' + esc(t.by) : '', t.to ? 'για ' + esc(t.to) : ''].filter(Boolean).join(', ')}</small></span></label>`
const link = (u, l) => `<a class="btn" href="${esc(u)}" target="_blank" rel="noopener">${l}</a>`
const pick = v => `<select name="p" id="fp" aria-label="Project"><option value="">Χωρίς project</option>${DB.projects.map(p => `<option value="${p.id}" ${p.id === v ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select>`
const none = t => `<p class="mut">${t}</p>`
const ACC = '../', SITE = '../../'
const itemUrl = i => web(i.url) || { roarwriter: 'https://alexisdigipro-hub.github.io/roarwriter/', roarlist: SITE + 'roarlist/', roardino: SITE + 'roardino/' }[i.app] || ''
const KIND = { roarwriter: 'Σενάριο', roarlist: 'Shot list', roardino: 'Ordino', link: 'Σύνδεσμος' }

const APPS = {
  roarmail: { n: 'RoarMail', u: SITE + 'lab/roarmail/' },
  roarme: { n: 'RoarMe', u: 'https://roarme.app/app/#roar-in' },
  roarwriter: { n: 'RoarWriter', w: 1180, h: 720, frame: ONE.WRITER + '/roarwriter/?suite=1' },
  roarlist: { n: 'RoarList', w: 1180, h: 720, frame: SITE + 'roarlist/', before: ONE.open },
  roartransfer: { n: 'RoarTransfer', u: 'https://roartransfer.com/#roar-in' },
  roardino: { n: 'Roardino App', w: 1080, h: 700, frame: SITE + 'roardino/?embed=1&suite=1' },
  'roardino-social': { n: 'Roardino', u: 'https://roardino.com/#roar-in' },
  roarref: { n: 'RoarRef', w: 1180, h: 720, frame: SITE + 'roarref/' },
  roarmask: { n: 'RoarFx Mask', w: 1080, h: 700, frame: SITE + 'lab/roarmask/' },
  roar3d: { n: 'Roar3D', u: 'https://hub.themadlions.com/previz/' },

  cal: { n: 'Ημερολόγιο', sys: 1, w: 880, h: 600, draw(s) {
      const m = s.m = s.m || new Date(new Date().getFullYear(), new Date().getMonth(), 1), sel = s.sel = s.sel || new Date(), st = new Date(m); st.setDate(1 - (m.getDay() + 6) % 7)
      const ds = Array.from({ length: 42 }, (_, i) => new Date(st.getFullYear(), st.getMonth(), st.getDate() + i)), k = key(sel), ev = DB.events.filter(e => key(e.at) === k), tk = DB.tasks.filter(t => t.due && key(t.due) === k)
      const e = s.ev && s.ev !== 'new' ? DB.events.find(x => x.id === s.ev) : null
      const form = s.ev ? `<form data-form="ev"><h3>${e ? 'Γεγονός' : 'Νέο γεγονός'}</h3><input name="t" id="ft" aria-label="Τίτλος" placeholder="Τίτλος" value="${esc(e?.t)}" maxlength="200"><input name="d" id="fd" type="date" aria-label="Ημερομηνία" value="${key(e?.at || sel)}"><label class="chk"><input name="all" id="fa" type="checkbox" ${e?.all ? 'checked' : ''}>Όλη μέρα</label><div class="two"><input name="from" id="ff" type="time" aria-label="Από" value="${e && !e.all ? hm(e.at) : '10:00'}"><input name="to" id="fo" type="time" aria-label="Έως" value="${e?.end ? hm(e.end) : e && !e.all ? hm(e.at) : '11:00'}"></div><input name="where" id="fw" aria-label="Πού" placeholder="Πού" value="${esc(e?.where)}">${pick(e?.p)}<div class="two"><button class="btn">Αποθήκευση</button><button type="button" class="btn alt" data-ev="">Άκυρο</button></div>${e?.own ? `<button type="button" class="btn bad" data-drop="${e.id}">Διαγραφή</button>` : ''}</form>` : ''
      return `<div class="cal"><div class="mon"><header><h2>${m.toLocaleDateString('el-GR', { month: 'long', year: 'numeric' })}</h2><button data-mon="-1" aria-label="Προηγούμενος μήνας">‹</button><button data-mon="0">Σήμερα</button><button data-mon="1" aria-label="Επόμενος μήνας">›</button></header><div class="dow">${['Δε', 'Τρ', 'Τε', 'Πε', 'Πα', 'Σα', 'Κυ'].map(x => `<span>${x}</span>`).join('')}</div><div class="days">${ds.map(d => `<button data-day="${+d}" class="${d.getMonth() !== m.getMonth() ? 'out' : ''} ${key(d) === key(new Date()) ? 'now' : ''} ${key(d) === k ? 'sel' : ''}"><b>${d.getDate()}</b><span>${DB.events.filter(e => key(e.at) === key(d)).slice(0, 4).map(e => `<i style="background:${P(e.p)?.color || '#889'}"></i>`).join('')}</span></button>`).join('')}</div></div>
      <div class="agenda">${form || `<h3>${sel.toLocaleDateString('el-GR', { weekday: 'long', day: 'numeric', month: 'long' })}</h3>${ev.map(evRow).join('')}${tk.map(taskRow).join('')}${ev.length + tk.length ? '' : none('Τίποτα αυτή τη μέρα.')}<p></p><button class="btn" data-ev="new">Νέο γεγονός</button>`}</div></div>` } },
  tasks: { n: 'Tasks', sys: 1, w: 580, h: 560, badge: () => DB.tasks.filter(t => t.ask || (!t.done && !t.to && t.due && t.due <= day(0))).length, draw() {
      const ask = DB.tasks.filter(t => t.ask), done = DB.tasks.filter(t => t.done).slice(0, 30)
      return `<div class="pg">${ask.length ? `<h2>Σου ζητήθηκαν</h2>${ask.map(t => `<div class="row"><span><b>${esc(t.t)}</b><small>${[t.by && 'από ' + esc(t.by), t.due && when(t.due)].filter(Boolean).join(', ')}</small></span><span class="two"><button class="btn" data-yes="${t.id}">Αποδοχή</button><button class="btn alt" data-no="${t.id}">Όχι</button></span></div>`).join('')}` : ''}<h2>Ανοιχτά</h2>${DB.tasks.filter(t => !t.done && !t.ask).map(taskRow).join('') || none('Κανένα ανοιχτό task.')}<form data-form="task" class="add"><input name="t" id="tkv" aria-label="Νέο task" placeholder="Νέο task" maxlength="300"><input name="d" id="tkd" type="date" aria-label="Προθεσμία">${pick()}<button class="btn">Πρόσθεσε</button></form>${done.length ? `<h2>Έγιναν</h2>${done.map(taskRow).join('')}` : ''}</div>` } },
  people: { n: 'Επαφές', sys: 1, w: 740, h: 520, draw(s) { const p = DB.people[s.i || 0]
      if (!p) return `<div class="pg">${none('Καμία επαφή ακόμα. Έρχονται από το RoarMail όταν είναι ανοιχτός ο συγχρονισμός.')}</div>`
      return split(s, `<input id="pq" data-pq aria-label="Αναζήτηση επαφών" placeholder="Αναζήτηση" value="${esc(s.q)}"><div class="plist">${peopleList(s)}</div>`,
        `<div class="card">${face(p.n, 'big')}<h2>${esc(p.n)}</h2>${p.r ? none(esc(p.r)) : ''}<p>${esc(p.email)}</p>${p.tel ? `<p>${esc(p.tel)}</p>` : ''}<a class="btn" href="mailto:${encodeURIComponent(p.email).replace('%40', '@')}">Στείλε mail</a></div>`) } },
  projects: { n: 'Projects', sys: 1, w: 860, h: 580, draw(s) { const p = DB.projects[s.i || 0], add = `<form data-form="project" class="add"><input name="t" id="pjv" aria-label="Νέο project" placeholder="Νέο project" maxlength="120"><button class="btn">Φτιάξ’ το</button></form>`
      if (!p) return `<div class="pg"><h2>Κανένα project ακόμα</h2>${none('Ένα project κρατά μαζί ένα γύρισμα: σενάριο, shot list, ordino, ημερομηνίες, tasks και ανθρώπους.')}${add}</div>`
      const ev = DB.events.filter(e => e.p === p.id && e.at >= day(0)), tk = DB.tasks.filter(t => t.p === p.id && !t.done && !t.ask), ns = p.people.map(i => i === DB.user.id ? DB.user.name : DB.names[i]).filter(Boolean)
      return split(s, DB.projects.map((x, i) => `<button class="it ${i === (s.i || 0) ? 'on' : ''}" data-pick="${i}"><b>${dot(x.id)}${esc(x.name)}</b><span>${x.items.length} ${x.items.length === 1 ? 'αρχείο' : 'αρχεία'}</span></button>`).join('') + add,
        `<div class="pg"><h2>${esc(p.name)}</h2><p class="faces">${ns.map(n => face(n)).join('')}<span class="mut">${esc(ns.join(', '))}</span></p><div class="files">${p.items.map(i => { const u = itemUrl(i), b = `${APPS[i.app] && !APPS[i.app].sys ? ico(i.app) : `<span class="ic sys">${svg(G.projects)}</span>`}<b>${esc(i.title || i.item_id)}</b><small>${i.kind === 'sender' ? 'Mail από' : KIND[i.app] || esc(i.app)}</small>`; return u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${b}</a>` : `<div>${b}</div>` }).join('') || none('Δεν έχει αρχεία ακόμα.')}</div>${ev.length ? `<h3>Ημερομηνίες</h3>${ev.map(e => `<button class="ev" data-ev="${e.id}"><i style="background:${p.color}"></i><span><b>${esc(e.t)}</b><span>${when(e.at)}, ${span(e)}</span></span></button>`).join('')}` : ''}${tk.length ? `<h3>Tasks</h3>${tk.map(taskRow).join('')}` : ''}<p></p>${link(ACC + '#projects', 'Αρχεία και άνθρωποι')}</div>`) } },
  news: { n: 'Ειδοποιήσεις', sys: 1, w: 500, h: 560, badge: () => DB.news.filter(n => !n.read).length, draw: () => `<div class="pg">${DB.news.some(n => !n.read) ? '<button class="btn alt" data-readall>Όλα διαβασμένα</button><p></p>' : ''}${newsList(DB.news)}</div>` },
  settings: { n: 'Ρυθμίσεις', sys: 1, w: 800, h: 580, draw(s) {
      const T = [['Εμφάνιση', () => `<h2>Φόντο</h2><div class="walls">${WALLS.map(w => `<button data-wall="${w.id}" class="${w.id === OS.wall ? 'on' : ''}"><img src="${w.src}" alt=""><span>${w.n}</span></button>`).join('')}</div><h2>Όψη</h2><div class="seg">${[['light', 'Φωτεινή'], ['dark', 'Σκούρα'], ['', 'Αυτόματη']].map(([k, n]) => `<button data-look="${k}" class="${OS.look === k ? 'on' : ''}">${n}</button>`).join('')}</div>`],
        ['Προφίλ', () => `<div class="card">${me('big')}<h2>${esc(DB.user.name)}</h2>${none(esc(DB.user.email))}</div><form data-form="profile" class="stack"><label>Όνομα<input name="n" id="prn" value="${esc(DB.user.display)}" maxlength="60" autocomplete="name"></label><label>Username<input name="u" id="pru" value="${esc(DB.user.handle)}" maxlength="24" autocapitalize="off"></label><button class="btn">Αποθήκευση</button></form>`],
        ['Ασφάλεια', () => `<h2>Αλλαγή κωδικού</h2><form data-form="pass" class="stack"><label>Νέος κωδικός<input name="p" id="npw" type="password" autocomplete="new-password"></label><button class="btn">Άλλαξέ τον</button></form><h2>Επαλήθευση δύο βημάτων</h2><p>${DB.mfa == null ? 'Φορτώνει…' : DB.mfa ? 'Είναι ενεργή.' : 'Δεν είναι ενεργή.'}</p><p></p>${link(ACC + '#me', 'Ρύθμισέ την στο account')}`],
        ['Συσκευές', () => `<h2>Συνδεδεμένο σε</h2>${DB.sessions ? `<div class="rows">${DB.sessions.map(x => `<div class="row"><span><b>${esc(agent(x.user_agent))}</b><small>${x.current ? 'Αυτή η συσκευή' : when(new Date(x.last_active)) + ', ' + hm(new Date(x.last_active))}</small></span>${x.current ? '' : `<button class="btn alt" data-end="${x.id}">Αποσύνδεση</button>`}</div>`).join('')}</div>` : none('Φορτώνει…')}`]]
      return split(s, T.map((t, i) => `<button class="it ${i === (s.i || 0) ? 'on' : ''}" data-pick="${i}"><b>${t[0]}</b></button>`).join(''), `<div class="pg">${T[s.i || 0][1]()}</div>`) } }
}
const plain = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ς/g, 'σ')
const peopleList = s => DB.people.map((x, i) => [x, i]).filter(([x]) => !s.q || plain(x.n + ' ' + x.email + ' ' + x.r).includes(plain(s.q))).slice(0, 100).map(([x, i]) => `<button class="it face-it ${i === (s.i || 0) ? 'on' : ''}" data-pick="${i}">${face(x.n)}<span><b class="cut0">${esc(x.n)}</b><span class="cut">${esc(x.r || x.email)}</span></span></button>`).join('') || none('Δεν βρέθηκε κάποιος.')
const agent = (ua = '') => {
  const app = (ua.match(/\b(Roar\w+)\/[\d.]+/) || [])[0], os = [['iPhone', 'iPhone'], ['iPad', 'iPad'], ['Android', 'Android'], ['Mac', 'Mac'], ['Windows', 'Windows'], ['Linux', 'Linux']].find(x => ua.includes(x[0]))?.[1], br = [['Edg/', 'Edge'], ['Chrome/', 'Chrome'], ['Firefox/', 'Firefox'], ['Safari/', 'Safari']].find(x => ua.includes(x[0]))?.[1]
  return [app ? app.replace('/', ' ') : br, os].filter(Boolean).join(', ') || 'Συσκευή'
}
const newsList = l => l.map(n => { const b = `${ico(APPS[n.app] ? n.app : 'news')}<span><b>${esc(n.t)}</b><span>${esc(n.b || when(n.at) + ', ' + hm(n.at))}</span></span>`; return `<div class="nt ${n.read ? 'old' : ''}">${n.url ? `<a href="${esc(n.url)}" target="_blank" rel="noopener" data-read="${n.id}">${b}</a>` : `<div class="nb">${b}</div>`}${n.read ? '' : `<button class="x" data-read="${n.id}" aria-label="Διαβάστηκε">×</button>`}</div>` }).join('') || '<p class="mut">Τίποτα καινούριο.</p>'
const ico = id => id === 'cal' ? `<span class="ic sys cal-ic"><small>${new Date().toLocaleDateString('el-GR', { weekday: 'short' })}</small><b>${new Date().getDate()}</b></span>` : APPS[id] && !APPS[id].sys ? `<span class="ic"><img src="${SITE}lab/${id === 'roarmask' ? 'roarmask/icon' : 'icons/' + id}.png" alt="" draggable="false"></span>` : `<span class="ic sys">${svg(G[id])}</span>`
