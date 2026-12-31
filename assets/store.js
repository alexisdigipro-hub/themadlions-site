// The theme `store`: the line of categories, Search, Share and the small bar of a product.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  // the category that is open stands in sight, also when the line of them is longer than the phone
  const on = $('.chips .on'); if (on) on.parentNode.scrollLeft = on.offsetLeft - (on.parentNode.clientWidth - on.offsetWidth) / 2;

  // the products in depth: a finger, the mouse, two fingers on a trackpad, the keyboard or a press on an icon; a spring brings the
  // nearest one to the middle. By itself every 6 seconds, until somebody touches it, and only while it is in sight.
  const sr = $('.sr');
  if (sr) {
    const S = [...sr.children], n = S.length, dk = $('.dk'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, mouse = matchMedia('(hover:hover) and (pointer:fine)').matches;
    const mod = (x) => ((x % n) + n) % n, near = (i) => { const d = mod(i - pos + n / 2) - n / 2; return d; };
    let pos = 0, to = 0, v = 0, cur = -1, raf = 0, timer, hold = false, moved = 0;
    const lens = document.createElement('span'); lens.className = 'lens'; dk.append(lens);
    const B = S.map((s, i) => { const b = document.createElement('button'), k = s.dataset.p, im = new Image(42, 42); b.type = 'button'; b.setAttribute('aria-label', $('.w', s).textContent); b.title = $('.w', s).textContent; im.src = `/img/i/${k === 'aifix' ? 'airemover' : k}.webp`; im.alt = ''; b.append(im); b.onclick = () => { stop(); go(i); }; dk.append(b); return b; });
    // the light behind a product: the strongest colour of its own picture
    const tint = (s) => { const im = $('.su', s); if (s.dataset.t || !im.naturalWidth) return; s.dataset.t = 1; const c = document.createElement('canvas'); c.width = 24; c.height = 15; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, 24, 15); const p = x.getImageData(0, 0, 24, 15).data; let r = 0, g = 0, b = 0, w = 0;
      for (let i = 0; i < p.length; i += 4) { const m = Math.max(p[i], p[i + 1], p[i + 2]), k = (m - Math.min(p[i], p[i + 1], p[i + 2])) ** 2; r += p[i] * k; g += p[i + 1] * k; b += p[i + 2] * k; w += k; }
      if (w < 9e3) return; const m = 215 / Math.max(r, g, b); s.style.setProperty('--c', `rgb(${[r, g, b].map((q) => Math.round(q * m)).join()})`); };
    // Where a product stands when it is d places from the middle. Only transform and opacity change, so nothing is painted again on the way.
    const X = S.map((s) => { const g = document.createElement('i'); g.className = 'gl'; s.prepend(g); return [$('.su', s), $('.cx', s), g]; }), cl = (d, m) => Math.max(-m, Math.min(m, d));
    const at = (d) => { const a = Math.abs(d), k = 1 / (1 + .311 * a); return [{ transform: `translate3d(${(74 * d * k).toFixed(3)}%,0,0) scale(${k.toFixed(4)}) rotateY(${(-20 * cl(d, 1.4)).toFixed(3)}deg)`, opacity: cl(1.12 - .5 * a, 1) < 0 ? 0 : cl(1.12 - .5 * a, 1) }, { transform: `translate3d(${(90 * cl(d, 1)).toFixed(2)}px,0,0)`, opacity: Math.max(0, 1 - 2.2 * a) }, { opacity: .42 * Math.max(0, 1 - a) }]; };
    const put = () => S.forEach((s, i) => { const d = near(i), a = Math.abs(d); at(a > 2.6 ? Math.sign(d) * 2.6 : d).forEach((o, j) => Object.assign(X[i][j].style, o)); });
    const mark = () => { const k = mod(Math.round(pos)); if (k === cur) return; const first = cur < 0; cur = k;
      S.forEach((s, i) => { const on = i === k; s.classList.toggle('on', on); s.style.zIndex = 20 - Math.min(mod(i - k), mod(k - i)); if (on) s.removeAttribute('aria-hidden'); else s.setAttribute('aria-hidden', 'true'); s.querySelectorAll('.cx a').forEach((x) => { x.tabIndex = on ? 0 : -1; }); });
      B.forEach((b, i) => { if (i === k) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
      lens.style.transform = `translateX(${B[k].offsetLeft}px)`; if (!calm && !first && lens.animate) lens.animate([{ scale: '1 1' }, { scale: '1.22 .84', offset: .35 }, { scale: '.95 1.06', offset: .7 }, { scale: '1 1' }], { duration: 560, easing: 'ease-out' });
      if (dk.scrollWidth > dk.clientWidth) dk.scrollTo({ left: B[k].offsetLeft + B[k].offsetWidth / 2 - dk.clientWidth / 2, behavior: calm || first ? 'auto' : 'smooth' }); };
    // A move: the spring is worked out once, before it starts, and handed to the browser, which plays it apart from the page's own work.
    let P = null, A = [], T0 = 0;
    const now = () => { if (!P) return; const f = (performance.now() - T0) / 1000 * 60, i = Math.floor(f); pos = i >= P.length - 1 ? P[P.length - 1] : P[i] + (P[i + 1] - P[i]) * (f - i); };
    const halt = () => { if (!P) return; now(); A.forEach((x) => x.cancel()); A = []; P = null; cancelAnimationFrame(raf); raf = 0; v = 0; put(); };
    const run = () => { const from = v; now(); A.forEach((x) => x.cancel()); A = []; cancelAnimationFrame(raf); raf = 0;
      if (calm) { P = null; pos = to = mod(to); mark(); put(); return; }
      const q = [pos]; let p = pos, w = from; for (let i = 0; i < 90; i++) { for (let j = 0; j < 4; j++) { w += (-130 * (p - to) - 20 * w) / 240; p += w / 240; } q.push(p); if (Math.abs(p - to) < .002 && Math.abs(w) < .03) break; } q.push(to); v = 0;
      const ms = (q.length - 1) * 1000 / 60, seen = S.map((_, i) => q.map((x) => { pos = x; return near(i); })); pos = to; put(); P = q; T0 = performance.now();
      seen.forEach((ds, i) => { if (ds.every((d) => Math.abs(d) > 2.4)) return; const fr = ds.map((d) => at(Math.abs(d) > 2.6 ? Math.sign(d) * 2.6 : d)); for (let j = 0; j < 3; j++) { if (j && ds.every((d) => Math.abs(d) > 1)) continue; A.push(X[i][j].animate(fr.map((x) => x[j]), { duration: ms })); } });
      pos = q[0]; const look = () => { now(); mark(); if (performance.now() - T0 < ms) { raf = requestAnimationFrame(look); return; } raf = 0; P = null; A = []; pos = to = mod(to); put(); }; look(); };
    const go = (i) => { now(); to = Math.round(pos + near(i)); run(); }, step = (d) => { to = Math.round(to) + d; run(); }, stop = () => clearInterval(timer);
    let ask = 0; const draw = () => { if (!ask) ask = requestAnimationFrame(() => { ask = 0; mark(); put(); }); };
    const W = () => $('.on .su', sr).offsetWidth * .56;
    let down = null, slid = false;
    sr.addEventListener('pointerdown', (e) => { if (e.button) return; stop(); down = { x: e.clientX, y: e.clientY, p: pos, id: e.pointerId, lx: e.clientX, lt: e.timeStamp, s: 0 }; slid = false; });
    sr.addEventListener('pointermove', (e) => { if (!down) return; const dx = e.clientX - down.x; if (!slid) { if (Math.abs(dx) < 7) return; slid = true; sr.setPointerCapture(down.id); sr.classList.add('drag'); halt(); down.x = e.clientX; down.p = pos; return; }
      const dt = Math.max(1, e.timeStamp - down.lt); down.s = .7 * down.s + .3 * (e.clientX - down.lx) / dt; down.lx = e.clientX; down.lt = e.timeStamp; pos = to = down.p - dx / W(); draw(); });
    const up = (e) => { if (!down) return; const d = down; down = null; sr.classList.remove('drag'); if (!slid) return; const s = e.timeStamp - d.lt > 90 ? 0 : -d.s / W(); v = s * 1000; to = Math.round(pos + Math.max(-1.4, Math.min(1.4, s * 190))); if (to === Math.round(d.p) && Math.abs(pos - d.p) > .12) to += Math.sign(pos - d.p); run(); setTimeout(() => { slid = false; }, 0); };
    sr.addEventListener('pointerup', up); sr.addEventListener('pointercancel', up); sr.addEventListener('dragstart', (e) => e.preventDefault());
    // a press on a product at the side brings it to the middle; on the one in the middle it opens its page
    sr.addEventListener('click', (e) => { const s = e.target.closest('.sd'); if (slid) { e.preventDefault(); return; } if (s && !s.classList.contains('on')) { e.preventDefault(); go(S.indexOf(s)); } }, true);
    let wt; sr.addEventListener('wheel', (e) => { if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.preventDefault(); stop(); halt(); pos = to = pos + e.deltaX / W() * .7; draw(); clearTimeout(wt); wt = setTimeout(() => { to = Math.round(pos); run(); }, 90); }, { passive: false });
    sr.addEventListener('keydown', (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); stop(); step(d); } });
    const box = $('.sw'); box.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hold = true; }); box.addEventListener('pointerleave', () => { hold = false; }); box.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) stop(); });
    // the one in the middle leans a little toward the mouse
    if (mouse && !calm) { let lean = 0; sr.addEventListener('pointermove', (e) => { if (down || P || lean || e.target !== $('.on .su', sr)) return; lean = requestAnimationFrame(() => { lean = 0; if (down || P) return; const im = X[cur][0], r = sr.getBoundingClientRect(), h = im.offsetHeight; im.style.transition = 'transform .25s ease-out'; im.style.transform = `translate3d(0%,0,0) scale(1) rotateY(${(((e.clientX - r.left) / r.width - .5) * 10).toFixed(2)}deg) rotateX(${(-((e.clientY - r.top) / h - .5) * 5).toFixed(2)}deg)`; }); }, { passive: true });
      const flat = () => { if (P) return; const im = X[cur][0]; im.style.transform = at(0)[0].transform; }; sr.addEventListener('pointerleave', flat); sr.addEventListener('pointerdown', () => { X.forEach((x) => { x[0].style.transition = ''; }); }, true); }
    addEventListener('scroll', () => { moved = Date.now(); }, { passive: true }); addEventListener('resize', () => { lens.style.transform = `translateX(${B[cur].offsetLeft}px)`; });
    // every product is unpacked and given its place on the graphics card once, at rest, one after the other: never in the middle of a move
    mark(); put(); S.forEach((s) => { $('.su', s).draggable = false; });
    (async () => { for (const d of [0, 1, -1, 2, -2, ...S.keys()]) { const s = S[mod(d)]; if (s.classList.contains('near')) continue; const im = $('.su', s); im.loading = 'eager'; try { await im.decode(); } catch {} tint(s); while (P || down) await new Promise((r) => setTimeout(r, 120)); s.classList.add('near'); await new Promise((r) => setTimeout(r, 60)); } })();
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
