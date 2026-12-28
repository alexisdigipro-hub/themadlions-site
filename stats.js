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
    if (!/\/account\//.test(location.pathname)) { const s = document.createElement('script'); s.src = (location.pathname.startsWith('/site/') ? '/site' : '') + '/deep.js'; s.async = true; s.onload = () => window.tmlDeep && window.tmlDeep(track); document.head.append(s) }
    return track
  })()
  tmlTrack('view')
})()
