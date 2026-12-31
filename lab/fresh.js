// The Lab's fresh layer (lab/fresh.css): the reading line, the light that follows the pointer on the cards, the icon
// leaning a little toward the pointer. Nothing else; pages work the same without it.
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  const bar = document.createElement('div'); bar.className = 'f-progress'; document.body.appendChild(bar)
  let queued = false
  const read = () => { queued = false; const h = document.documentElement.scrollHeight - innerHeight; bar.style.setProperty('--f-read', h > 0 ? Math.min(1, scrollY / h).toFixed(4) : 0) }
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(read) } }, { passive: true }); read()
  document.addEventListener('pointermove', (e) => {
    const c = e.target.closest?.('.f-card')
    if (c) { const r = c.getBoundingClientRect(); c.style.setProperty('--mx', `${e.clientX - r.left}px`); c.style.setProperty('--my', `${e.clientY - r.top}px`) }
    if (still) return
    document.querySelectorAll('.f-icon').forEach((ic) => {
      const r = ic.getBoundingClientRect(), dx = (e.clientX - (r.left + r.width / 2)) / innerWidth, dy = (e.clientY - (r.top + r.height / 2)) / innerHeight
      ic.style.transform = `rotateY(${(dx * 16).toFixed(2)}deg) rotateX(${(-dy * 16).toFixed(2)}deg)`
    })
  }, { passive: true })
})()

// The Lab's way around (Alex, 29 Oct: "from an app's page you can't get anywhere: put the other apps and the home page"):
// a round button in the top bar opens the menu: The Mad Lions, the Lab, and every app with its icon, this one marked. Phones and tablets only.
;(() => {
  const SITE = /themadlions\.com$/.test(location.hostname) || location.hostname === 'roartransfer.com' || location.hostname === 'roarme.app' ? 'https://themadlions.com/' : new URL('../'.repeat(location.pathname.includes('/lab/') ? 2 : 1), location.href).href
  const isEl = () => document.documentElement.lang === 'el' || /\/el\//.test(location.pathname)
  const APPS = [
    ['roarme', 'RoarMe', 'https://roarme.app/', 'The messenger for crews', 'Το chat για συνεργεία'],
    ['roartransfer', 'RoarTransfer', 'https://roartransfer.com/about/', 'Big files, one link', 'Μεγάλα αρχεία, ένα link'],
    ['roarmail', 'RoarMail', 'lab/roarmail/', 'Every mailbox, one inbox', 'Όλα τα mail, ένα inbox'],
    ['roarref', 'RoarRef', 'lab/roarref/', 'Character sheets for AI', 'Φύλλα χαρακτήρων για AI'],
    ['roarsheet', 'RoarSheet', 'lab/roarsheet/', 'The call sheet, in one link', 'Το ορντίνο, σε ένα link'],
    ['roarlist', 'RoarList', 'lab/roarlist/', 'The shot list', 'Η λίστα πλάνων'],
    ['roarwriter', 'RoarWriter', 'lab/roarwriter/', 'Screenwriting', 'Γράψιμο σεναρίου'],
    ['roarkit', 'RoarKit', 'lab/roarkit/', 'Eighteen tools', 'Δεκαοκτώ εργαλεία'],
    ['roarmorph', 'RoarMorph', 'lab/roarmorph/', 'Convert and compress', 'Μετατροπή και συμπίεση'],
    ['roarplay', 'RoarPlay', 'lab/roarplay/', 'Plays everything', 'Παίζει τα πάντα'],
  ]
  const here = (APPS.find(([k]) => location.pathname.includes('/' + k + '/') || (k === 'roartransfer' && location.hostname === 'roartransfer.com') || (k === 'roarme' && location.hostname === 'roarme.app')) || [])[0]
  const bar = document.querySelector('header.bar, .bar')
  if (!bar) return
  const href = (p) => (/^https?:/.test(p) ? p : SITE + p)
  const btn = document.createElement('button')
  btn.type = 'button'; btn.className = 'f-apps-btn'; btn.setAttribute('aria-label', isEl() ? 'Εφαρμογές' : 'Apps'); btn.setAttribute('aria-expanded', 'false')
  btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="6" height="6" rx="1.6"/><rect x="14" y="4" width="6" height="6" rx="1.6"/><rect x="4" y="14" width="6" height="6" rx="1.6"/><rect x="14" y="14" width="6" height="6" rx="1.6"/></svg>'
  const menu = document.createElement('div')
  menu.className = 'f-apps'; menu.hidden = true
  const draw = () => { const el = isEl(); menu.innerHTML = `<div class="f-apps-top"><a href="${SITE}">${el ? 'Αρχική' : 'Home'} · The Mad Lions</a><a href="${SITE}lab/">The Lab</a></div>` +
    '<div class="f-apps-grid">' + APPS.map(([k, n, p, en, gr]) => `<a href="${href(p)}"${k === here ? ' class="on" aria-current="page"' : ''}><img src="${SITE}lab/icons/${k}.png" alt="" width="40" height="40" loading="lazy"><span><b>${n}</b><small>${el ? gr : en}</small></span></a>`).join('') + '</div>' }
  const end = bar.querySelector('.end') || bar
  end.insertBefore(btn, bar.querySelector('.end') ? end.firstChild : bar.querySelector(':scope > .pill, :scope > .fam-mb'))
  // a computer gets one plain button back to the Lab instead (fresh.css), where neither the line on top nor the page has one
  if (!document.querySelector('.fam') && !bar.querySelector('a.pill[href="../"]')) {
    const lab = document.createElement('a'); lab.className = 'f-back'; lab.href = SITE + 'lab/'
    lab.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 18l-6-6 6-6"/></svg>The Lab'
    end.insertBefore(lab, btn)
  }
  document.body.appendChild(menu)
  const set = (open) => { if (open) draw(); menu.hidden = !open; btn.setAttribute('aria-expanded', String(open)); btn.classList.toggle('on', open) }
  btn.addEventListener('click', (e) => { e.stopPropagation(); set(menu.hidden) })
  document.addEventListener('click', (e) => { if (!menu.hidden && !menu.contains(e.target)) set(false) })
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false) })
})()

// Statistics for Studio (themadlions.com/admin/), anonymous and without anything kept in the browser: the page, where from,
// phone or computer, the language, a random number of this opening, how long it was looked at. It goes through the hub's
// functions/api/visit.js, which adds country, city, browser and system and never keeps the IP address (Alex, 28 Dec 2026).
// Nothing is sent inside a frame, with ?nostats= in the address, or by a browser that a machine drives (our own checks). The same lines stand in four places, change them together:
// stats.js, social/stats.js, lab/fresh.js, index.html (and the live index.html of themadlions-site).
;(() => {
  const tmlTrack = (() => {
    if (/[?&](theme|nostats)=/.test(location.search) || window.top !== window || navigator.webdriver) return () => {}
    const visitor = Math.random().toString(36).slice(2) + Date.now().toString(36)
    try { localStorage.removeItem('tml_site_vid') } catch (e) {}
    // where from: the campaign written in the link (utm_source), then the site before this one (our own too, so a second page
    // is not taken for a new visitor), then the mark Facebook, Instagram, Google or TikTok leave on a link. Nothing else of the address
    let referrer = ''
    try { referrer = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, '') : '' } catch (e) {}
    try {
      const q = new URLSearchParams(location.search), own = referrer === location.hostname.replace(/^www\./, '')
      const from = ['source', 'medium', 'campaign'].map((k) => (q.get(`utm_${k}`) || '').replace(/[|\s]+/g, ' ').trim().slice(0, 50))
      if (from[0] && !own) referrer = `utm:${from.join('|')}`
      else if (!referrer) referrer = q.has('fbclid') ? 'facebook.com' : q.has('igsh') || q.has('igshid') ? 'instagram.com' : q.has('gclid') ? 'google.com' : q.has('ttclid') ? 'tiktok.com' : ''
    } catch (e) {}
    let before = null // the page before this one, on the same site
    try { const r = new URL(document.referrer); if (r.hostname === location.hostname) before = r.pathname.slice(0, 200) } catch (e) {}
    const device = innerWidth < 700 ? 'phone' : innerWidth < 1100 ? 'tablet' : 'computer'
    const key = 'sb_publishable_o1OB_ohozPq1Xr2jg2ZSHA_3GsusXFL'
    const track = (kind, ref) => {
      const row = { kind, ref: ref != null ? String(ref).slice(0, 200) : kind === 'view' ? before : null, path: location.pathname.slice(0, 200), referrer: referrer.slice(0, 200), device, lang: (document.documentElement.lang || '').slice(0, 10), visitor }
      // plain text, so the browser asks nothing first; if that door is shut the visit is written straight, without the place
      fetch('https://hub.themadlions.com/api/visit', { method: 'POST', keepalive: true, body: JSON.stringify({ ...row, touch: navigator.maxTouchPoints > 1 }) })
        .then((r) => { if (!r.ok) throw 0 })
        .catch(() => !/^(view|play|lead|share|shop)$/.test(kind) || fetch('https://naibamqexcqnqhbbqafa.supabase.co/rest/v1/site_events', { method: 'POST', keepalive: true,
          headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(row) }).catch(() => {}))
    }
    // how long the page was in front of the visitor: told when they leave it, again only if they came back for 5 seconds more
    let since = document.hidden ? 0 : Date.now(), sum = 0, told = 0
    const left = () => {
      if (since) { sum += Date.now() - since; since = 0 }
      const s = Math.min(3600, Math.round(sum / 1000))
      if (s >= told + 5 || (!told && s)) { told = s; track('stay', s) }
    }
    document.addEventListener('visibilitychange', () => { if (document.hidden) left(); else since = Date.now() })
    addEventListener('pagehide', left)
    // what is done on the page (deep.js), a little later so that it never slows the page
    { const s = document.createElement('script'); s.src = (location.pathname.startsWith('/site/') ? '/site' : '') + '/deep.js'; s.async = true; s.onload = () => window.tmlDeep && window.tmlDeep(track); document.head.append(s) }
    return track
  })()
  tmlTrack('view')
})()
