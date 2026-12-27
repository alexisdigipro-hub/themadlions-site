// The first thing the page runs (a file of its own since 27 Dec 2026, so that the page can refuse every script that is not
// one of its files: _headers). The version stands once, in index.html's data-v; raise it there, in the ?v= and in version.json.
// 1. The old address themadlions.com/social/ sends people to roardino.com, keeping the page they asked for (the #/ part).
//    Only on themadlions.com: on roardino.com itself, on the hub's copy and on a test server nothing happens.
(function () { try { var h = location.hostname; if (h === 'themadlions.com' || h === 'www.themadlions.com') location.replace('https://roardino.com/' + location.hash) } catch (e) {} })();
// 2. Always the newest Roardino at the plain address (Alex, 5 Nov): Safari may keep an old copy of this page; it asks
//    version.json (never cached) and, if a newer one is out, loads it once. While it asks (at most 0.9 s) the page stays
//    hidden behind the wordmark, so an old layout never shows first (Alex, 6 Nov). A ?v= it used is taken off again.
(function () {
  var R = document.documentElement, V = R.getAttribute('data-v'); window.RD_V = V;
  try { if (/[?&]v=/.test(location.search)) history.replaceState(null, '', location.pathname + location.hash) } catch (e) {}
  R.classList.add('vcheck');
  var done = function () { R.classList.remove('vcheck') };
  setTimeout(done, 900);
  try {
    fetch('version.json?' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.json() }).then(function (j) {
      if (j && j.v && j.v !== V && !sessionStorage.getItem('rd-upd-' + j.v)) { sessionStorage.setItem('rd-upd-' + j.v, '1'); location.replace(location.pathname + '?v=' + j.v + location.hash) } else done()
    }).catch(done)
  } catch (e) { done() }
})();
// 3. The theme's colour before the first paint
(function () {
  var r = document.documentElement, d = false; r.className += ' booting';
  try {
    var s = JSON.parse(localStorage.getItem('roardino-prefs') || '{}'), m = s.theme || 'auto';
    d = m === 'dark' || (m === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
    if (d) r.dataset.theme = 'dark'; if (s.text) r.dataset.text = s.text; if (s.accent && s.accent !== 'red') r.dataset.accent = s.accent
  } catch (e) {}
  r.style.background = d ? '#1f2328' : '#eceef1'; r.style.colorScheme = d ? 'dark' : 'light';
  var t = document.querySelector('meta[name=theme-color]'); if (t) t.content = d ? '#1f2328' : '#eceef1'
})();
