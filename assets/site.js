// RoarStars store. Menu, feature tabs, buy buttons.
(() => {
  const tb = document.querySelectorAll('.tabs button'), gs = document.querySelectorAll('.grp');
  tb.forEach((b) => b.addEventListener('click', () => {
    tb.forEach((x) => x.classList.toggle('on', x === b));
    gs.forEach((g) => { g.hidden = b.dataset.g !== 'all' && g.dataset.g !== b.dataset.g });
  }));
  // The menu: a sheet on a phone; on a computer a group closes once something in it is chosen.
  const mp = document.getElementById('menu'), mb = document.querySelector('.bar .mb');
  if (mp && mb) {
    mb.addEventListener('click', () => { mp.showModal(); mb.setAttribute('aria-expanded', 'true'); });
    mp.addEventListener('close', () => mb.setAttribute('aria-expanded', 'false'));
    mp.addEventListener('click', (e) => { if (e.target.closest('a,.mb')) mp.close(); });
  }
  document.querySelectorAll('.mi').forEach((m) => {
    m.addEventListener('click', () => { m.classList.add('shut'); document.activeElement.blur(); });
    m.addEventListener('mouseleave', () => m.classList.remove('shut')); m.addEventListener('focusin', () => m.classList.remove('shut'));
    m.addEventListener('keydown', (e) => { if (e.key === 'Escape') m.classList.add('shut'); });
  });
  // Paddle checkout: set PADDLE when the live account is approved.
  const PADDLE = null; // { token: 'live_...', prices: { 'roarfx-editing': 'pri_...' } }
  let ready = false;
  const load = () => new Promise((ok, no) => { if (window.Paddle) return ok(); const s = document.createElement('script');
    s.src = 'https://cdn.paddle.com/paddle/v2/paddle.js'; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  document.querySelectorAll('[data-buy]').forEach((b) => b.addEventListener('click', async () => {
    const msg = b.closest('.hero, .end, main').querySelector('.msg');
    if (!PADDLE || !PADDLE.prices[b.dataset.buy]) { if (msg) msg.textContent = 'Checkout is not open yet. Online orders through Paddle are coming soon.'; return; }
    try { await load(); if (!ready) { Paddle.Initialize({ token: PADDLE.token }); ready = true; }
      Paddle.Checkout.open({ items: [{ priceId: PADDLE.prices[b.dataset.buy], quantity: 1 }], customData: { app: b.dataset.buy },
        settings: { successUrl: location.origin + '/thanks/' } });
    } catch (e) { if (msg) msg.textContent = 'The checkout could not open. Please try again, or write to support@roarstars.com.'; }
  }));
})();
