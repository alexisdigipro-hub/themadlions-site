// The theme `store`: the line of categories, Search, Share and the small bar of a product.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  // the category that is open stands in sight, also when the line of them is longer than the phone
  const on = $('.chips .on'); if (on) on.parentNode.scrollLeft = on.offsetLeft - (on.parentNode.clientWidth - on.offsetWidth) / 2;

  // the products in depth: a finger, the mouse, two fingers on a trackpad, the keyboard or a press on an icon; a spring brings the
  // nearest one to the middle. By itself every 6 seconds, until somebody touches it, and only while it is in sight.
  const sr = $('.sr');
  if (sr) {
    const S = [...sr.children], n = S.length, dk = $('.dk'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mod = (x) => ((x % n) + n) % n, near = (i) => { const d = mod(i - pos + n / 2) - n / 2; return d; };
    let pos = 0, to = 0, v = 0, cur = -1, raf = 0, mid = 0, timer, hold = false, moved = 0;
    const lens = document.createElement('span'); lens.className = 'lens'; dk.append(lens);
    const B = S.map((s, i) => { const b = document.createElement('button'), k = s.dataset.p, im = new Image(42, 42); b.type = 'button'; b.setAttribute('aria-label', $('.w', s).textContent); b.title = $('.w', s).textContent; im.src = `/img/i/${k === 'aifix' ? 'airemover' : k}.webp`; im.alt = ''; b.append(im); b.onclick = () => { stop(); go(i); }; dk.append(b); return b; });
    // the light behind a product: the strongest colour of its own picture
    const tint = (s) => { const im = $('.su', s); if (s.dataset.t || !im.naturalWidth) return; s.dataset.t = 1; const c = document.createElement('canvas'); c.width = 24; c.height = 15; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, 24, 15); const p = x.getImageData(0, 0, 24, 15).data; let r = 0, g = 0, b = 0, w = 0;
      for (let i = 0; i < p.length; i += 4) { const m = Math.max(p[i], p[i + 1], p[i + 2]), k = (m - Math.min(p[i], p[i + 1], p[i + 2])) ** 2; r += p[i] * k; g += p[i + 1] * k; b += p[i + 2] * k; w += k; }
      if (w < 9e3) return; const m = 215 / Math.max(r, g, b); s.style.setProperty('--c', `rgb(${[r, g, b].map((q) => Math.round(q * m)).join()})`); };
    // Where a product stands when it is d places from the middle. Only transform and opacity change, so nothing is painted again on the way.
    const X = S.map((s) => { const g = document.createElement('i'); g.className = 'gl'; s.prepend(g); return [$('.su', s), $('.cx', s), g]; }), cl = (d, m) => Math.max(-m, Math.min(m, d));
    const at = (d) => { const a = Math.abs(d), k = 1 / (1 + .311 * a); return [{ transform: `translate3d(${(74 * d * k).toFixed(3)}%,0,0) scale(${k.toFixed(4)}) rotateY(${(-20 * cl(d, 1.4)).toFixed(3)}deg)`, opacity: cl(1.12 - .5 * a, 1) < 0 ? 0 : cl(1.12 - .5 * a, 1) }, { transform: `translate3d(${(90 * cl(d, 1)).toFixed(2)}px,0,0)`, opacity: Math.max(0, 1 - 2.2 * a) }, { opacity: .42 * Math.max(0, 1 - a) }]; };
    const was = []; const put = () => S.forEach((s, i) => { const d = Math.max(-2.6, Math.min(2.6, near(i))); if (was[i] === d) return; was[i] = d; at(d).forEach((o, j) => Object.assign(X[i][j].style, o)); });
    // The icon under the line changes at once; the product comes in front when it is half way. Sizes are read once, never in the middle of a move.
    let lit = -1, L = [], dw = 0, wide = false; const size = () => { L = B.map((b) => b.offsetLeft); dw = dk.clientWidth; wide = dk.scrollWidth > dw; bw = B[0].offsetWidth; }; let bw = 0;
    const dock = (k) => { if (k === lit) return; const first = lit < 0; if (!first) B[lit].removeAttribute('aria-current'); lit = k; B[k].setAttribute('aria-current', 'true');
      lens.style.transform = `translateX(${L[k]}px)`; if (!calm && !first && lens.animate) lens.animate([{ scale: '1 1' }, { scale: '1.22 .84', offset: .35 }, { scale: '.95 1.06', offset: .7 }, { scale: '1 1' }], { duration: 560, easing: 'ease-out' });
      if (wide) dk.scrollTo({ left: L[k] + bw / 2 - dw / 2, behavior: calm || first ? 'auto' : 'smooth' }); };
    const Z = []; const front = (k) => { if (k === cur) return; const old = cur; cur = k; S.forEach((s, i) => { const z = 20 - Math.min(mod(i - k), mod(k - i)); if (Z[i] !== z) s.style.zIndex = Z[i] = z; });
      for (const i of old < 0 ? S.keys() : [old, k]) { const on = i === k; S[i].classList.toggle('on', on); if (on) S[i].removeAttribute('aria-hidden'); else S[i].setAttribute('aria-hidden', 'true'); S[i].querySelectorAll('.cx a').forEach((x) => { x.tabIndex = on ? 0 : -1; }); } };
    const mark = () => { const k = mod(Math.round(pos)); dock(k); front(k); };
    // A move: the spring is worked out once, before it starts, and handed to the browser, which plays it apart from the page's own work.
    let P = null, A = [], T0 = 0;
    const now = () => { if (!P) return; const f = (performance.now() - T0) / 1000 * 60, i = Math.floor(f), end = i >= P.length - 1; pos = end ? P[P.length - 1] : P[i] + (P[i + 1] - P[i]) * (f - i); v = end ? 0 : (P[i + 1] - P[i]) * 60; };
    const rest = () => { A.forEach((x) => x.cancel()); A = []; clearTimeout(raf); clearTimeout(mid); };
    const halt = () => { if (!P) return; now(); rest(); P = null; v = 0; mark(); put(); };
    const run = () => { now(); const from = v; rest();
      if (calm) { P = null; pos = to = mod(to); mark(); put(); return; }
      const q = [pos]; let p = pos, w = from, half = 0; for (let i = 0; i < 90; i++) { for (let j = 0; j < 4; j++) { w += (-130 * (p - to) - 20 * w) / 240; p += w / 240; } q.push(p); if (!half && Math.abs(p - to) < .5) half = i + 1; if (Math.abs(p - to) < .002 && Math.abs(w) < .03) break; } while ((q.length - 1) % 3) q.push(to); q.push(to, to, to); v = 0;
      const ms = (q.length - 1) * 1000 / 60, few = q.filter((_, i) => i % 3 === 0), T = few.map((x) => S.map((_, i) => { pos = x; return Math.max(-2.6, Math.min(2.6, near(i))); })); pos = to;
      S.forEach((_, i) => { const ds = T.map((r) => r[i]); if (ds.every((d) => Math.abs(d) > 2.24)) return; const fr = ds.map(at); for (let j = 0; j < 3; j++) { if (j && ds.every((d) => Math.abs(d) >= 1)) continue; A.push(X[i][j].animate(fr.map((x) => x[j]), { duration: ms })); } });
      put(); P = q; T0 = performance.now(); pos = q[0]; const k = mod(to); dock(k); mid = setTimeout(() => front(k), half * 1000 / 60); raf = setTimeout(() => { P = null; A = []; v = 0; pos = to = mod(to); front(k); put(); }, ms + 30); };
    const go = (i) => { now(); to = Math.round(pos + near(i)); run(); }, step = (d) => { to = Math.round(to) + d; run(); }, stop = () => clearInterval(timer);
    let ask = 0; const draw = () => { if (!ask) ask = requestAnimationFrame(() => { ask = 0; mark(); put(); }); };
    const W = () => $('.on .su', sr).offsetWidth * .56;
    let down = null, slid = false;
    sr.addEventListener('pointerdown', (e) => { if (e.button) return; stop(); down = { x: e.clientX, y: e.clientY, p: pos, id: e.pointerId, lx: e.clientX, lt: e.timeStamp, s: 0 }; slid = false; });
    sr.addEventListener('pointermove', (e) => { if (!down) return; const dx = e.clientX - down.x; if (!slid) { if (Math.abs(dx) < 7) return; slid = true; sr.setPointerCapture(down.id); sr.classList.add('drag'); halt(); down.x += Math.sign(dx) * 7; down.p = pos; }
      const dt = Math.max(1, e.timeStamp - down.lt); down.s = .7 * down.s + .3 * (e.clientX - down.lx) / dt; down.lx = e.clientX; down.lt = e.timeStamp; pos = to = down.p - (e.clientX - down.x) / W(); draw(); });
    const up = (e) => { if (!down) return; const d = down; down = null; sr.classList.remove('drag'); if (!slid) return; const s = e.timeStamp - d.lt > 90 ? 0 : -d.s / W(); v = s * 1000; to = Math.round(pos + Math.max(-.6, Math.min(.6, s * 190))); if (to === Math.round(d.p) && Math.abs(pos - d.p) > .12) to += Math.sign(pos - d.p); run(); setTimeout(() => { slid = false; }, 0); };
    sr.addEventListener('pointerup', up); sr.addEventListener('pointercancel', up); sr.addEventListener('dragstart', (e) => e.preventDefault());
    // a press on a product at the side brings it to the middle; on the one in the middle it opens its page
    sr.addEventListener('click', (e) => { const s = e.target.closest('.sd'); if (slid) { e.preventDefault(); return; } if (s && !s.classList.contains('on')) { e.preventDefault(); go(S.indexOf(s)); } }, true);
    // Two fingers on a trackpad: one swipe, one product, at once. The Mac goes on sending events for a second or more after the fingers
    // have left; those are let go. A new swipe is known by this: the push had died down to almost nothing, and now it grows again.
    // A pause alone says nothing soon after a move: a busy Safari hands the events over late and in one piece.
    let acc = 0, last = 0, done = 0, peak = 0, low = 0, fell = 0, back = 0, way = 0;
    sr.addEventListener('wheel', (e) => { const u = e.deltaMode ? 20 : 1, dx = e.deltaX * u, a = Math.abs(dx), t = e.timeStamp; if (a <= Math.abs(e.deltaY * u)) return; if (e.cancelable) e.preventDefault(); stop(); if (down) return;
      const gap = t - last, r = a / Math.max(1, gap / 17); last = t; if (gap > 200 && (!done || t - done > 900)) { acc = 0; done = 0; }
      if (done) { if (gap > 200 && a < 7) { fell = 3; low = a; } peak = Math.max(peak, r); if (a < peak * .4) { fell++; low = Math.min(low, a); } back = Math.sign(dx) === way ? 0 : back + a;
        if (!(back > 30 || (t - done > 300 && fell > 2 && low <= 8 && r >= Math.max(14, low * 3.5)))) return; acc = 0; done = 0; }
      acc += dx; if (Math.abs(acc) < 16) return; way = Math.sign(acc); done = t; peak = r; low = 1e9; fell = back = 0; step(way); }, { passive: false });
    sr.addEventListener('keydown', (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); stop(); step(d); } });
    const box = $('.sw'); box.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hold = true; }); box.addEventListener('pointerleave', () => { hold = false; }); box.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) stop(); });
    addEventListener('scroll', () => { moved = Date.now(); }, { passive: true }); addEventListener('resize', () => { size(); lens.style.transform = `translateX(${L[lit]}px)`; });
    // every product is unpacked and given its place on the graphics card once, at rest, one after the other: never in the middle of a move
    size(); mark(); put(); S.forEach((s) => { $('.su', s).draggable = false; });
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
