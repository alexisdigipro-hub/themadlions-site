'use strict';
/* RoarRef's glass family (Alex, 31 Dec 2026: "do it like RoarRef, with its animations"), with RoarRef's own timing.
   TRAVEL  the lens under a choice lifts, stretches and lands on the new one (tabs, themes, languages)
   PRESS   what a finger is on shows the split rim            MORPH   a panel or a menu opens as a drop
   LIQUID  a window wobbles and settles                       DROP    a new row, a notice falls in
   SHINE   a light passes over the red buttons and the cards  TILT    a card leans toward the mouse on a computer
   GLOW    the field being typed in                           LIFT    a page comes in as one piece, rising
   RIPPLE  a ring of glass from where a card is tapped
   The looks are in app.css; all of it is off with the system's Reduce Motion. */
const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const MOUSE = matchMedia('(hover:hover) and (pointer:fine)').matches;
function replay(el, cls, ms){
  if (CALM || !el) return;
  el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
  clearTimeout(el['_' + cls]); el['_' + cls] = setTimeout(() => el.classList.remove(cls), ms);
}
// the glass under the chosen one of a row (or column) of buttons; call the answer after the choice changes
function lens(box){
  const l = document.createElement('span'); l.className = 'lens'; l.setAttribute('aria-hidden', 'true'); box.prepend(l);
  let was = '';
  const put = go => {
    const b = box.querySelector('[aria-pressed="true"],[aria-selected="true"]');
    if (!b || !b.offsetWidth){ l.style.opacity = 0; was = ''; return; }
    const at = [b.offsetLeft, b.offsetTop, b.offsetWidth, b.offsetHeight].join();
    if (at === was) return;
    l.classList.toggle('still', !go || !was);
    Object.assign(l.style, { opacity: 1, width: b.offsetWidth + 'px', height: b.offsetHeight + 'px', transform: `translate(${b.offsetLeft}px,${b.offsetTop}px)` });
    if (go && was){ replay(l, 'gl-travel', 480); replay(b, 'gl-pop', 520); }
    was = at;
  };
  new ResizeObserver(() => put(false)).observe(box);
  return () => put(true);
}
if (!CALM){
  addEventListener('pointerdown', e => {
    const host = e.button <= 0 && e.target.closest && e.target.closest('.thumb'); if (!host) return;
    const r = host.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, R = Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y));
    const k = document.createElement('i'); k.className = 'gl-ripple';
    Object.assign(k.style, { left: x - R + 'px', top: y - R + 'px', width: 2 * R + 'px', height: 2 * R + 'px' });
    host.append(k); setTimeout(() => k.remove(), 650);
  }, true);
  addEventListener('pointerup', e => { const b = e.target.closest && e.target.closest('.pill.main'); if (b) replay(b, 'gl-shine', 800); }, true);
  if (MOUSE){
    let on = null;
    const off = () => { if (on){ on.classList.remove('gl-tilt'); on.style.removeProperty('--tx'); on.style.removeProperty('--ty'); on = null; } };
    addEventListener('pointermove', e => {
      const c = e.target.closest && e.target.closest('.pcard'); if (c !== on) off(); if (!c) return;
      const r = c.getBoundingClientRect(); on = c; c.classList.add('gl-tilt');
      c.style.setProperty('--tx', (((e.clientX - r.left) / r.width - .5) * 7).toFixed(2) + 'deg');
      c.style.setProperty('--ty', (-((e.clientY - r.top) / r.height - .5) * 6).toFixed(2) + 'deg');
    }, { passive: true });
  }
}
