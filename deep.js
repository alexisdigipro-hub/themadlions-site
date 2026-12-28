// What the visitors of themadlions.com do on a page, for the Studio: loaded by the four counters (stats.js, lab/fresh.js,
// index.html and the live index.html), which hand it their own track(). Not on Roardino, nor on the Roar Account page.
// Nothing is kept in the browser. The first block is the one of scripts/visits.js: change them together.
window.tmlDeep = (track) => {
  // deep: what is pressed, how far down they go, how fast the page opened, its errors. The same block stands in deep.js
  const deep = (send, words, still) => {
    const own = location.hostname.replace(/^www\./, '')
    // a press: the words of a button or link where the page is public, else only where a link goes. Never a field, an email, a long number
    const said = {}; let presses = 0
    document.addEventListener('click', (e) => {
      const b = e.target.closest && e.target.closest('a[href], button, [role=button]'); if (!b || presses >= 30 || b.closest('[data-notrack]')) return
      let to = '', t = ''
      try { const u = new URL(b.getAttribute('href') || '', location.href); if (b.hasAttribute('href')) to = /^(mailto|tel):$/.test(u.protocol) ? u.protocol.slice(0, -1) : !/^https?:$/.test(u.protocol) ? '' : u.hostname.replace(/^www\./, '') !== own ? u.hostname.replace(/^www\./, '') : u.pathname === location.pathname ? u.hash.slice(0, 30) : words ? u.pathname : still(u.pathname) } catch (x) {}
      if (words) t = (b.getAttribute('aria-label') || b.innerText || b.title || '').replace(/\s+/g, ' ').trim().slice(0, 60)
      if (/@|\d{6}/.test(t)) t = ''
      const say = [t, to.slice(0, 100)].filter(Boolean).join(' → '); if (!say || said[say] > 2) return
      said[say] = (said[say] || 0) + 1; presses++; send('click', say)
    }, true)
    let low = 0, errors = 0, lcp = 0, moved = 0, told = false
    const look = () => { const h = document.documentElement; low = Math.max(low, h.scrollHeight <= innerHeight + 4 ? 100 : Math.min(100, Math.round((scrollY + innerHeight) / h.scrollHeight * 100))) }
    addEventListener('scroll', look, { passive: true }); setTimeout(look, 1500)
    addEventListener('error', (e) => { if (!e.message || errors++ >= 3) return; let f = ''; try { f = e.filename ? new URL(e.filename).pathname.split('/').pop() : '' } catch (x) {}; send('error', `${words ? e.message.replace(/https?:\S+/g, '').slice(0, 140) : (e.message.match(/^(?:Uncaught )?\w*Error/) || ['Error'])[0]} (${f}:${e.lineno || 0})`) })
    try {
      new PerformanceObserver((l) => { l.getEntries().forEach((x) => { lcp = x.startTime }) }).observe({ type: 'largest-contentful-paint', buffered: true })
      new PerformanceObserver((l) => { l.getEntries().forEach((x) => { if (!x.hadRecentInput) moved += x.value }) }).observe({ type: 'layout-shift', buffered: true })
    } catch (x) {}
    // told once, when they leave: opened in so many milliseconds, first answer, how much it jumped
    const bye = () => {
      if (told) return; told = true; look(); send('scroll', low)
      const n = performance.getEntriesByType && performance.getEntriesByType('navigation')[0], open = lcp || (n && n.domContentLoadedEventEnd)
      if (n && open) send('speed', `${Math.round(open)}|${Math.round(n.responseStart)}|${moved.toFixed(2)}`)
    }
    document.addEventListener('visibilitychange', () => { if (document.hidden) bye() }); addEventListener('pagehide', bye)
  }
  deep(track, true, (p) => p)
  // how much of a film was seen: the player says where it is; told when the film closes or the page is left
  let film = null
  const close = () => { if (!film) return; const f = film; film = null; if (f.top > 0 && f.long > 0) track('seen', `${Math.min(100, Math.round(f.top / f.long * 100))}|${f.name}`) }
  const at = (t, long) => { if (film && t >= 0 && long > 0) { film.top = Math.max(film.top, t); film.long = long } }
  const box = document.getElementById('pframe')
  if (box) {
    new MutationObserver(() => {
      const el = box.querySelector('iframe, video')
      if (!el) return close()
      if (film && film.el === el) return
      close(); film = { el, name: ((document.getElementById('ptitle') || {}).textContent || '').slice(0, 150), top: 0, long: 0 }
      if (el.tagName === 'VIDEO') el.addEventListener('timeupdate', () => { if (film && film.el === el) at(el.currentTime, el.duration) })
      else el.addEventListener('load', () => { const say = (m, to) => { try { el.contentWindow.postMessage(JSON.stringify(m), to) } catch (e) {} }
        if (/youtube/.test(el.src)) say({ event: 'listening', id: 1, channel: 'widget' }, 'https://www.youtube.com'); else say({ method: 'addEventListener', value: 'timeupdate' }, 'https://player.vimeo.com') })
    }).observe(box, { childList: true })
    addEventListener('message', (e) => {
      if (!film || !film.el.contentWindow || e.source !== film.el.contentWindow) return
      let d = e.data; try { if (typeof d === 'string') d = JSON.parse(d) } catch (x) { return }
      if (e.origin === 'https://www.youtube.com' && d && d.info) { if (d.info.duration) film.long = d.info.duration; at(d.info.currentTime, film.long) }
      if (e.origin === 'https://player.vimeo.com' && d) { if (d.event === 'ready') film.el.contentWindow.postMessage(JSON.stringify({ method: 'addEventListener', value: 'timeupdate' }), e.origin); if (d.data) at(d.data.seconds, d.data.duration) }
    })
    document.addEventListener('visibilitychange', () => { if (document.hidden && film && film.top) { track('seen', `${Math.min(100, Math.round(film.top / film.long * 100))}|${film.name}`); film.top = 0 } }) // back again: counted from here
  }
}
