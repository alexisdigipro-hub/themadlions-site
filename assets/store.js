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
    let pos = 0, to = 0, v = 0, cur = -1, raf = 0, last = 0, timer, hold = false, moved = 0;
    const lens = document.createElement('span'); lens.className = 'lens'; dk.append(lens);
    const B = S.map((s, i) => { const b = document.createElement('button'), k = s.dataset.p, im = new Image(42, 42); b.type = 'button'; b.setAttribute('aria-label', $('.w', s).textContent); b.title = $('.w', s).textContent; im.src = `/img/i/${k === 'aifix' ? 'airemover' : k}.webp`; im.alt = ''; b.append(im); b.onclick = () => { stop(); go(i); }; dk.append(b); return b; });
    // the light behind a product: the strongest colour of its own picture
    const tint = (s) => { const im = $('.su', s); if (s.dataset.t || !im.naturalWidth) return; s.dataset.t = 1; const c = document.createElement('canvas'); c.width = 24; c.height = 15; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, 24, 15); const p = x.getImageData(0, 0, 24, 15).data; let r = 0, g = 0, b = 0, w = 0;
      for (let i = 0; i < p.length; i += 4) { const m = Math.max(p[i], p[i + 1], p[i + 2]), k = (m - Math.min(p[i], p[i + 1], p[i + 2])) ** 2; r += p[i] * k; g += p[i + 1] * k; b += p[i + 2] * k; w += k; }
      if (w < 9e3) return; const m = 215 / Math.max(r, g, b); s.style.setProperty('--c', `rgb(${[r, g, b].map((q) => Math.round(q * m)).join()})`); };
    const draw = () => {
      S.forEach((s, i) => { const d = near(i); s.style.setProperty('--d', d.toFixed(4)); s.classList.toggle('far', Math.abs(d) > 2.4); });
      const k = mod(Math.round(pos)); if (k === cur) return; cur = k;
      S.forEach((s, i) => { const on = i === k; s.classList.toggle('on', on); s.toggleAttribute('aria-hidden', !on); if (!on) s.setAttribute('aria-hidden', 'true'); s.querySelectorAll('a').forEach((a) => { a.tabIndex = on ? 0 : -1; }); s.style.removeProperty('--tx'); s.style.removeProperty('--ty'); });
      B.forEach((b, i) => { if (i === k) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
      lens.style.transform = `translateX(${B[k].offsetLeft}px)`; if (!calm && lens.animate) lens.animate([{ scale: '1 1' }, { scale: '1.22 .84', offset: .35 }, { scale: '.95 1.06', offset: .7 }, { scale: '1 1' }], { duration: 560, easing: 'ease-out' });
      if (dk.scrollWidth > dk.clientWidth) dk.scrollTo({ left: B[k].offsetLeft + B[k].offsetWidth / 2 - dk.clientWidth / 2, behavior: calm ? 'auto' : 'smooth' });
    };
    const tick = (t) => { let h = Math.min(.032, (t - last) / 1000 || .016); last = t; for (let j = 0; j < 2; j++) { v += (-150 * (pos - to) - 21 * v) * h / 2; pos += v * h / 2; } if (Math.abs(pos - to) < .0008 && Math.abs(v) < .01) { pos = to = mod(to); v = 0; raf = 0; draw(); return; } draw(); raf = requestAnimationFrame(tick); };
    const run = () => { if (calm) { pos = to = mod(to); draw(); return; } if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    const go = (i) => { to = Math.round(pos + near(i)); run(); }, step = (d) => { to = Math.round(to) + d; run(); }, stop = () => clearInterval(timer);
    const W = () => $('.on .su', sr).offsetWidth * .62;
    let down = null, slid = false;
    sr.addEventListener('pointerdown', (e) => { if (e.button) return; stop(); down = { x: e.clientX, y: e.clientY, p: pos, id: e.pointerId, lx: e.clientX, lt: e.timeStamp, s: 0 }; slid = false; });
    sr.addEventListener('pointermove', (e) => { if (!down) return; const dx = e.clientX - down.x; if (!slid) { if (Math.abs(dx) < 7) return; slid = true; sr.setPointerCapture(down.id); sr.classList.add('drag'); cancelAnimationFrame(raf); raf = 0; down.x = e.clientX; down.p = pos; return; }
      const dt = Math.max(1, e.timeStamp - down.lt); down.s = .7 * down.s + .3 * (e.clientX - down.lx) / dt; down.lx = e.clientX; down.lt = e.timeStamp; pos = to = down.p - dx / W(); draw(); });
    const up = (e) => { if (!down) return; const d = down; down = null; sr.classList.remove('drag'); if (!slid) return; const s = e.timeStamp - d.lt > 90 ? 0 : -d.s / W(); v = s * 1000; to = Math.round(pos + Math.max(-1.4, Math.min(1.4, s * 190))); if (to === Math.round(d.p) && Math.abs(pos - d.p) > .12) to += Math.sign(pos - d.p); run(); setTimeout(() => { slid = false; }, 0); };
    sr.addEventListener('pointerup', up); sr.addEventListener('pointercancel', up); sr.addEventListener('dragstart', (e) => e.preventDefault());
    // a press on a product at the side brings it to the middle; on the one in the middle it opens its page
    sr.addEventListener('click', (e) => { const s = e.target.closest('.sd'); if (slid) { e.preventDefault(); return; } if (s && !s.classList.contains('on')) { e.preventDefault(); go(S.indexOf(s)); } }, true);
    let wt; sr.addEventListener('wheel', (e) => { if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.preventDefault(); stop(); cancelAnimationFrame(raf); raf = 0; v = 0; pos = to = pos + e.deltaX / W() * .7; draw(); clearTimeout(wt); wt = setTimeout(() => { to = Math.round(pos); run(); }, 90); }, { passive: false });
    sr.addEventListener('keydown', (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); stop(); step(d); } });
    const box = $('.sw'); box.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hold = true; }); box.addEventListener('pointerleave', () => { hold = false; }); box.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) stop(); });
    // the one in the middle leans a little toward the mouse
    if (mouse && !calm) { sr.addEventListener('pointermove', (e) => { const im = $('.on .su', sr); if (down || raf || e.target !== im) return; const r = im.getBoundingClientRect(); im.style.setProperty('--tx', ((e.clientX - r.left) / r.width - .5) * 7); im.style.setProperty('--ty', -((e.clientY - r.top) / r.height - .5) * 6); }, { passive: true }); sr.addEventListener('pointerout', (e) => { if (e.target.classList.contains('su')) { e.target.style.removeProperty('--tx'); e.target.style.removeProperty('--ty'); } }); }
    addEventListener('scroll', () => { moved = Date.now(); }, { passive: true }); addEventListener('resize', () => { lens.style.transform = `translateX(${B[cur].offsetLeft}px)`; });
    S.forEach((s) => { const im = $('.su', s); im.draggable = false; if (im.complete) tint(s); im.addEventListener('load', () => tint(s)); });
    draw(); new IntersectionObserver(([x]) => { box.dataset.seen = x.isIntersecting ? 1 : ''; }, { threshold: .55 }).observe(sr);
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
