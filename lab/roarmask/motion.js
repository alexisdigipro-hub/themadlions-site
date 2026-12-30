/* RoarRef's glass family on RoarFx Mask. It only watches the page app.js draws, so app.js needs no knowledge of it. */
{
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const replay = (el, cls, ms) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); clearTimeout(el['_' + cls]); el['_' + cls] = setTimeout(() => el.classList.remove(cls), ms); };
  // TRAVEL: one lens per group. Its last place is kept by the group's name, since app.js redraws whole panels.
  const HOSTS = '.ptabs,.seg,.tools', last = new Map();
  const keyOf = h => h.dataset.seg ? 's' + h.dataset.seg : h.dataset.k ? 'k' + h.dataset.k : h.dataset.side ? 'p' + h.dataset.side : 'tools';
  function place(h) {
    const b = h.querySelector('.on'); let l = h.querySelector('.lensx');
    if (!b || !b.offsetWidth) { if (l) l.style.opacity = 0; return; }
    const k = keyOf(h), to = [b.offsetLeft, b.offsetTop, b.offsetWidth, b.offsetHeight], was = last.get(k);
    const set = p => { l.style.translate = p[0] + 'px ' + p[1] + 'px'; l.style.width = p[2] + 'px'; l.style.height = p[3] + 'px'; };
    const fresh = !l;
    if (fresh) { l = document.createElement('span'); l.className = 'lensx'; l.setAttribute('aria-hidden', 'true'); h.prepend(l); set(was || to); }
    l.style.opacity = 1;
    if (was && String(was) !== String(to) && !calm) {
      void l.offsetWidth; l.classList.add('go'); set(to); replay(l, 'gl-travel', 480);
      const s = b.querySelector('svg'); if (s) replay(s, 'gl-pop', 520);
    } else { l.classList.remove('go'); set(to); }
    last.set(k, to);
  }
  let due = 0;
  const all = () => { due = 0; document.querySelectorAll(HOSTS).forEach(place); };
  const soon = () => { if (!due) due = requestAnimationFrame(all); };
  const lift = home => { home.querySelectorAll('.hhead,.htitle,.hsubt,.htools,#hList>*').forEach((e, i) => e.style.setProperty('--i', Math.min(i, 9))); replay(home, 'gl-first', 1100); };
  const rows = new Set(); let rowsReady = 0;
  new MutationObserver(ms => {
    let lens = false;
    for (const m of ms) {
      const t = m.target;
      if (t.classList && t.classList.contains('lensx')) continue;
      if (m.type === 'attributes') {
        if (m.attributeName === 'class') { if (t.matches('.ptab,.tool,.seg button,.body')) lens = true; continue; }
        if (t.matches('.pane') && !t.hidden) { t.querySelectorAll('.sub').forEach((e, i) => e.style.setProperty('--i', i)); replay(t, 'gl-in', 800); lens = true; }
        continue;
      }
      for (const n of m.addedNodes) {
        if (n.nodeType !== 1 || n.classList.contains('lensx')) continue;
        if (n.matches(HOSTS) || n.querySelector('.seg')) lens = true;
        if (n.classList.contains('home')) lift(n);
        if (n.classList.contains('layer') && n.dataset.id && !rows.has(n.dataset.id)) { rows.add(n.dataset.id); if (Date.now() > rowsReady) replay(n, 'gl-drop', 460); }
      }
      for (const n of m.removedNodes) if (n.nodeType === 1 && n.classList.contains('home') && !document.querySelector('.home')) { rowsReady = Date.now() + 400; replay(document.querySelector('.app'), 'gl-open', 760); lens = true; }
    }
    if (lens) soon();
  }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'hidden'] });
  addEventListener('resize', soon);
  if (document.fonts) document.fonts.ready.then(soon);
  soon();
  const h0 = document.querySelector('.home'); if (h0) lift(h0);
  if (!calm) {
    // RIPPLE, a ring from where a card is pressed
    addEventListener('pointerdown', e => {
      const host = e.target.closest && e.target.closest('.hthumb'); if (!host || e.button > 0) return;
      const r = host.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, R = Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y));
      const k = document.createElement('i'); k.className = 'gl-ripple'; Object.assign(k.style, { left: x - R + 'px', top: y - R + 'px', width: 2 * R + 'px', height: 2 * R + 'px' });
      host.appendChild(k); setTimeout(() => k.remove(), 650);
    }, true);
    // SHINE
    addEventListener('pointerup', e => { const b = e.target.closest && e.target.closest('.pill.main'); if (b) replay(b, 'gl-shine', 800); }, true);
    // TILT
    if (matchMedia('(hover:hover) and (pointer:fine)').matches) addEventListener('pointermove', e => {
      const c = e.target.closest && e.target.closest('.hgrid .hcard:not(.hnew)');
      document.querySelectorAll('.gl-tilt').forEach(x => { if (x !== c) x.classList.remove('gl-tilt'); });
      if (!c) return; const r = c.getBoundingClientRect();
      c.style.setProperty('--tx', (((e.clientX - r.left) / r.width - .5) * 7).toFixed(2) + 'deg'); c.style.setProperty('--ty', (-((e.clientY - r.top) / r.height - .5) * 6).toFixed(2) + 'deg'); c.classList.add('gl-tilt');
    }, { passive: true });
    // SCROLL
    addEventListener('scroll', e => { const t = e.target; if (t.classList && t.classList.contains('home')) t.classList.toggle('gl-compact', t.scrollTop > 24); }, true);
  }
}
