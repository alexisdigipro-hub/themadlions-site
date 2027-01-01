// The theme `store`: the line of categories, Search, Share and the small bar of a product.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  // the category that is open stands in sight, also when the line of them is longer than the phone
  const on = $('.chips .on'); if (on) on.parentNode.scrollLeft = on.offsetLeft - (on.parentNode.clientWidth - on.offsetWidth) / 2;

  // The products in depth. The row is a real scrolled line, moved by the browser itself (in Safari on the Mac this loses one frame
  // a move, moving every product by itself lost up to six). The depth is tied to the scroll in store.css. Here: the endless round, the icons,
  // the mouse, the keyboard, and a step by itself every 6 seconds until somebody touches it, only while it is in sight.
  const sr = $('.sr');
  if (sr) {
    const S = [...sr.children], n = S.length, dk = $('.dk'), box = $('.sw'), half = n - 1 >> 1, mid = n * Math.round(200 / n), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mod = (x) => ((x % n) + n) % n;
    let p = 1, W = 1, cur = null, to = 0, timer, hold = false, moved = 0, busy = 0;
    const lens = document.createElement('span'); lens.className = 'lens'; dk.append(lens);
    const B = S.map((s, i) => { const b = document.createElement('button'), k = s.dataset.p, im = new Image(42, 42); b.type = 'button'; b.setAttribute('aria-label', $('.w', s).textContent); b.title = $('.w', s).textContent; im.src = `/img/i/${k === 'aifix' ? 'airemover' : k}.webp`; im.alt = ''; b.append(im); b.onclick = () => { stop(); go(i); }; dk.append(b); return b; });
    const G = S.map(() => { const g = document.createElement('i'); g.className = 'gl'; box.prepend(g); return g; });
    // the light behind a product: the strongest colour of its own picture
    const tint = (s) => { const im = $('.su', s); if (s.dataset.t || !im.naturalWidth) return; s.dataset.t = 1; const c = document.createElement('canvas'); c.width = 24; c.height = 15; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, 24, 15); const p = x.getImageData(0, 0, 24, 15).data; let r = 0, g = 0, b = 0, w = 0;
      for (let i = 0; i < p.length; i += 4) { const m = Math.max(p[i], p[i + 1], p[i + 2]), k = (m - Math.min(p[i], p[i + 1], p[i + 2])) ** 2; r += p[i] * k; g += p[i + 1] * k; b += p[i + 2] * k; w += k; }
      if (w < 9e3) return; const m = 215 / Math.max(r, g, b); G[S.indexOf(s)].style.setProperty('--c', `rgb(${[r, g, b].map((q) => Math.round(q * m)).join()})`); };
    // the line is 400 places long and starts in its middle; a product that is out of sight on one side is set down on the other
    const left = (k) => (k + .5) * p - W / 2, place = () => (sr.scrollLeft + W / 2) / p - .5, I = [];
    let L = [], dw = 0, bw = 0, wide = false; const size = () => { W = sr.clientWidth; p = S[0].getBoundingClientRect().width; L = B.map((b) => b.offsetLeft); bw = B[0].offsetWidth; dw = dk.clientWidth; wide = dk.scrollWidth > dw; };
    const mark = () => { const k = Math.round(place()); if (k === cur) return; const first = cur === null, old = first ? -1 : mod(cur), m = mod(k); cur = k;
      S.forEach((s, i) => { const d = mod(i - m + half) - half, z = 20 - Math.abs(d); if (I[i] !== k + d) { I[i] = k + d; s.style.setProperty('--i', k + d); } if (s.style.zIndex !== String(z)) s.style.zIndex = z;
        if (!first && i !== m && i !== old) return; const on = i === m; s.classList.toggle('on', on); G[i].classList.toggle('on', on); if (on) s.removeAttribute('aria-hidden'); else s.setAttribute('aria-hidden', 'true'); s.querySelectorAll('.cx a').forEach((x) => { x.tabIndex = on ? 0 : -1; }); });
      if (!first) B[old].removeAttribute('aria-current'); B[m].setAttribute('aria-current', 'true'); lens.style.transform = `translateX(${L[m]}px)`;
      if (wide) dk.scrollTo({ left: L[m] + bw / 2 - dw / 2, behavior: calm || first ? 'auto' : 'smooth' }); };
    const spot = (k) => { const r = S[mod(k)].getBoundingClientRect(); return I[mod(k)] === k ? sr.scrollLeft + r.left + r.width / 2 - sr.getBoundingClientRect().left - W / 2 : left(k); };
    const jump = (k) => { to = k; busy = performance.now(); sr.scrollTo({ left: spot(k), behavior: calm ? 'instant' : 'smooth' }); };
    const at = () => performance.now() - busy < 700 ? to : Math.round(place());
    const go = (i) => { const c = at(); jump(c + mod(i - mod(c) + half) - half); }, step = (d) => jump(at() + d), stop = () => clearInterval(timer);
    let ask = 0; sr.addEventListener('scroll', () => { if (!ask) ask = requestAnimationFrame(() => { ask = 0; mark(); }); }, { passive: true });
    // a finger or the mouse takes hold of the line and lets go of it: to the next one, or to the place it was pulled to
    let down = null, slid = false;
    sr.addEventListener('pointerdown', (e) => { stop(); if (e.button || down) return; down = { x: e.clientX, k: cur, id: e.pointerId, lx: e.clientX, lt: e.timeStamp, s: 0 }; slid = false; });
    sr.addEventListener('pointermove', (e) => { const d = down; if (!d || e.pointerId !== d.id) return; const dx = e.clientX - d.x; if (!slid) { if (Math.abs(dx) < 7) return; slid = true; busy = 0; d.l = sr.scrollLeft; d.o = Math.sign(dx) * 7; sr.setPointerCapture(d.id); sr.classList.add('drag'); }
      d.s = .7 * d.s + .3 * (e.clientX - d.lx) / Math.max(1, e.timeStamp - d.lt); d.lx = e.clientX; d.lt = e.timeStamp; sr.scrollTo({ left: d.l - dx + d.o, behavior: 'instant' }); });
    const up = (e) => { const d = down; if (!d || e.pointerId !== d.id) return; down = null; if (!slid) return; sr.classList.remove('drag'); const q = place(), s = e.timeStamp - d.lt > 90 ? 0 : -d.s / p * 190, far = Math.abs(q - d.k), most = e.pointerType === 'mouse' ? Math.max(1, Math.round(far)) : 1; let k = Math.round(q + Math.max(-.6, Math.min(.6, s))); if (k === d.k && far > .12) k += Math.sign(q - d.k); jump(Math.max(d.k - most, Math.min(d.k + most, k))); setTimeout(() => { slid = false; }, 0); };
    sr.addEventListener('pointerup', up); sr.addEventListener('pointercancel', up); sr.addEventListener('dragstart', (e) => e.preventDefault());
    // two fingers on a trackpad: one swipe is one product, however long the Mac lets it coast
    let acc = 0, last = 0, done = 0, peak = 0, low = 0, fell = 0, back = 0, way = 0;
    sr.addEventListener('wheel', (e) => { const u = e.deltaMode ? 20 : 1, dx = e.deltaX * u, a = Math.abs(dx), t = e.timeStamp; if (a <= Math.abs(e.deltaY * u)) return; if (e.cancelable) e.preventDefault(); stop(); if (down) return;
      const gap = t - last, r = a / Math.max(1, gap / 17); last = t; if (gap > 200 && (!done || t - done > 900)) { acc = 0; done = 0; }
      if (done) { if (gap > 200 && a < 7) { fell = 3; low = a; } peak = Math.max(peak, r); if (a < peak * .4) { fell++; low = Math.min(low, a); } back = Math.sign(dx) === way ? 0 : back + a;
        if (!(back > 30 || (t - done > 300 && fell > 2 && low <= 8 && r >= Math.max(14, low * 3.5)))) return; acc = 0; done = 0; }
      acc += dx; if (Math.abs(acc) < 16) return; way = Math.sign(acc); done = t; peak = r; low = 1e9; fell = back = 0; step(way); }, { passive: false });
    // a press on a product at the side brings it to the middle; on the one in the middle it opens its page
    sr.addEventListener('click', (e) => { const s = e.target.closest('.sd'); if (slid) { e.preventDefault(); return; } if (s && !s.classList.contains('on')) { e.preventDefault(); go(S.indexOf(s)); } }, true);
    sr.addEventListener('keydown', (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); stop(); step(d); } });
    box.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hold = true; }); box.addEventListener('pointerleave', () => { hold = false; }); box.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) stop(); });
    addEventListener('scroll', () => { moved = Date.now(); }, { passive: true });
    sr.classList.add('js'); S.forEach((s, i) => s.style.setProperty('--i', mid + mod(i + half) - half)); size(); sr.scrollLeft = left(mid); mark(); to = cur; sr.scrollLeft = spot(cur);
    let w0 = innerWidth; addEventListener('resize', () => { if (innerWidth === w0 && W === sr.clientWidth) return; w0 = innerWidth; const k = cur; size(); sr.scrollLeft = spot(k); lens.style.transform = `translateX(${L[mod(k)]}px)`; });
    // every product is unpacked once, at rest, one after the other
    (async () => { for (const d of [0, 1, -1, 2, -2, ...S.keys()]) { const s = S[mod(d)]; if (s.classList.contains('near')) continue; const im = $('.su', s); im.draggable = false; im.loading = 'eager'; try { await im.decode(); } catch {} tint(s); s.classList.add('near'); await new Promise((r) => setTimeout(r, 60)); } })();
    new IntersectionObserver(([x]) => { box.dataset.seen = x.isIntersecting ? 1 : ''; }, { threshold: .55 }).observe(sr);
    if (!calm) timer = setInterval(() => { if (!hold && !down && !document.hidden && box.dataset.seen && Date.now() - moved > 1500) step(1); }, 6000);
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
  $$('.fx input').forEach((r) => { const [c, l] = [$('.fc', r.parentNode), $('i', r.parentNode)], m = $('img', c); let q = 0; const f = () => { q = 0; const x = r.value; c.style.transform = l.style.transform = `translateX(${x}%)`; m.style.transform = `translateX(${-x}%)`; }; r.addEventListener('input', () => { if (!q) q = requestAnimationFrame(f); }); f(); });
  $$('.bx input').forEach((r) => { const f = () => r.parentNode.style.setProperty('--p', r.value + '%'); r.addEventListener('input', f); f(); });

  const sh = $('.shr');
  if (sh) sh.addEventListener('click', async () => {
    const url = location.origin + location.pathname;
    try { if (navigator.share) await navigator.share({ title: sh.dataset.t, url }); else { await navigator.clipboard.writeText(url); const z = $('.pz small'), t = z.textContent; z.textContent = 'Link copied'; setTimeout(() => { z.textContent = t; }, 1800); } } catch (e) { /* closed without sharing */ }
  });

  const mini = $('.mini2'), head = $('.phd .ac,.bm .ac');
  if (mini && head && window.IntersectionObserver) new IntersectionObserver(([e]) => { const on = !e.isIntersecting && e.boundingClientRect.top < 0; mini.classList.toggle('in', on); mini.inert = !on; mini.setAttribute('aria-hidden', String(!on)); }).observe(head);

  // RoarFilm: the projector. The light opens once, then grows with the scroll. Without a script it stays half open (store.css)
  const bm = $('.bm');
  if (bm) {
    const st = $('.bs'), lit = $('.lit'), lk = $$('.lk button'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    let t0 = 0, on = 0, pick = 0;
    const draw = (now) => {
      on = 0; t0 = t0 || now;
      const w = st.clientWidth, h = st.clientHeight, ih = Math.max(h, w * 1084 / 1920), i = calm ? 1 : Math.min(1, (now - t0) / 1800);
      const s = Math.min(1, Math.max(0, (st.getBoundingClientRect().top - bm.getBoundingClientRect().top) / Math.max(1, bm.offsetHeight - h)));
      const y = 50 - 18.5 * ih / h, r = (1 - (1 - i) ** 3) * 34 + s * 110;
      // once the circle covers the farthest corner it is taken off: a clipped picture costs a slow browser twice the time per frame
      const full = r / 100 * Math.hypot(w, h) / Math.SQRT2 >= Math.hypot(w / 2, Math.max(y, 100 - y) / 100 * h);
      lit.style.clipPath = full ? 'none' : '';
      if (!full) { st.style.setProperty('--y', y + '%'); st.style.setProperty('--r', r + '%'); }
      if (i < 1) ask();
    };
    const ask = () => { if (!on) on = requestAnimationFrame(draw); };
    addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); ask();
    $('.lk').hidden = false;
    lk.forEach((b) => b.addEventListener('click', async () => {
      const n = ++pick, m = new Image(); m.sizes = lit.sizes; m.srcset = b.dataset.set || ''; m.src = b.dataset.src;
      lk.forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
      try { await m.decode(); } catch (e) { /* the browser shows it when it can */ }
      if (n === pick) { lit.srcset = m.srcset; lit.src = m.src; t0 = 0; ask(); }
    }));
  }

  // on a phone the features open at their first group, not all at once
  const tab = $$('.own .tabs button')[1]; if (tab && innerWidth <= 700) tab.click();
})();
