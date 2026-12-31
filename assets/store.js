// The theme `store`: the line of categories, Search, Share and the small bar of a product.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  // the category that is open stands in sight, also when the line of them is longer than the phone
  const on = $('.chips .on'); if (on) on.parentNode.scrollLeft = on.offsetLeft - (on.parentNode.clientWidth - on.offsetWidth) / 2;

  // the slider: a finger, the arrows, the keyboard; by itself every 5 seconds, until somebody touches it, and only while it is in
  // sight and the page stands still
  const sr = $('.sr');
  if (sr) {
    const n = sr.children.length, dt = $('.dt'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches; let i = 0, hold = false, moved = 0, timer;
    dt.innerHTML = '<i></i>'.repeat(n);
    const mark = () => { const k = Math.min(n - 1, Math.max(0, Math.round(sr.scrollLeft / (sr.clientWidth || 1)))); if (k === i && dt.children[i].className) return; dt.children[i].className = ''; i = k; dt.children[i].className = 'on'; };
    const step = (d) => { const k = (i + d + n) % n; sr.scrollTo({ left: k * sr.clientWidth, behavior: calm || Math.abs(k - i) > 1 ? 'auto' : 'smooth' }); };
    const seen = () => { const r = sr.getBoundingClientRect(); return r.top > -80 && r.top + r.height * .6 < innerHeight; };
    const stop = () => { clearInterval(timer); };
    sr.addEventListener('scroll', mark, { passive: true });
    ['touchstart', 'wheel', 'pointerdown', 'keydown'].forEach((e) => sr.addEventListener(e, stop, { passive: true }));
    const box = $('.sw'); box.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hold = true; }); box.addEventListener('pointerleave', () => { hold = false; });
    box.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) stop(); });
    $('.sn').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { stop(); step(+b.dataset.n); } });
    sr.addEventListener('keydown', (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); step(d); } });
    addEventListener('scroll', () => { moved = Date.now(); }, { passive: true });
    addEventListener('resize', () => { sr.scrollLeft = i * sr.clientWidth; });
    if (!calm) timer = setInterval(() => { if (!hold && !document.hidden && seen() && Date.now() - moved > 1500) step(1); }, 5000);
    mark();
  }

  const q = $('main .sf input'), res = $('.res');
  if (q && res) {
    const items = $$('[data-s]', res), h = $('h2', res), br = $('.br'), none = $('.none');
    const run = () => {
      const ws = q.value.toLowerCase().trim().split(/\s+/).filter(Boolean); let n = 0;
      items.forEach((x) => { const hit = ws.length ? ws.every((w) => x.dataset.s.includes(w)) : !x.matches('.gl2'); x.hidden = !hit; if (hit) n++; });
      br.hidden = !!ws.length; h.textContent = ws.length ? 'Results' : 'Everything'; h.hidden = !n; none.hidden = !!n;
      history.replaceState(null, '', ws.length ? '?q=' + encodeURIComponent(q.value.trim()) : location.pathname);
    };
    q.value = new URLSearchParams(location.search).get('q') || ''; if (q.value) run();
    q.addEventListener('input', run); q.form.addEventListener('submit', (e) => { e.preventDefault(); run(); q.blur(); });
  }

  // before and after: the line follows the finger, the mouse or the arrow keys
  $$('.bx input').forEach((r) => { const f = () => r.parentNode.style.setProperty('--p', r.value + '%'); r.addEventListener('input', f); f(); });

  const sh = $('.shr');
  if (sh) sh.addEventListener('click', async () => {
    const url = location.origin + location.pathname;
    try { if (navigator.share) await navigator.share({ title: sh.dataset.t, url }); else { await navigator.clipboard.writeText(url); const z = $('.pz small'), t = z.textContent; z.textContent = 'Link copied'; setTimeout(() => { z.textContent = t; }, 1800); } } catch (e) { /* closed without sharing */ }
  });

  const mini = $('.mini2'), head = $('.phd .ac');
  if (mini && head && window.IntersectionObserver) new IntersectionObserver(([e]) => { const on = !e.isIntersecting && e.boundingClientRect.top < 0; mini.classList.toggle('in', on); mini.inert = !on; mini.setAttribute('aria-hidden', String(!on)); }).observe(head);

  // on a phone the features open at their first group, not all at once
  const tab = $$('.own .tabs button')[1]; if (tab && innerWidth <= 700) tab.click();
})();
