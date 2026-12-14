// RoarStars store. Category filter, feature tabs, buy buttons.
(() => {
  const cb = document.querySelectorAll('.cats button'), cards = document.querySelectorAll('.cards .pc[data-cat]');
  cb.forEach((b) => b.addEventListener('click', () => {
    cb.forEach((x) => x.classList.toggle('on', x === b));
    cards.forEach((c) => { c.hidden = b.dataset.c !== 'all' && c.dataset.cat !== b.dataset.c });
  }));
  const tb = document.querySelectorAll('.tabs button'), gs = document.querySelectorAll('.grp');
  tb.forEach((b) => b.addEventListener('click', () => {
    tb.forEach((x) => x.classList.toggle('on', x === b));
    gs.forEach((g) => { g.hidden = b.dataset.g !== 'all' && g.dataset.g !== b.dataset.g });
  }));
  // Paddle checkout: set PADDLE when the live account is approved.
  const PADDLE = null; // { token: 'live_...', prices: { 'roarfx-editing': 'pri_...' } }
  let ready = false;
  const load = () => new Promise((ok, no) => { if (window.Paddle) return ok(); const s = document.createElement('script');
    s.src = 'https://cdn.paddle.com/paddle/v2/paddle.js'; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  document.querySelectorAll('[data-buy]').forEach((b) => b.addEventListener('click', async () => {
    const msg = b.closest('.head, .end, main').querySelector('.msg');
    if (!PADDLE || !PADDLE.prices[b.dataset.buy]) { if (msg) msg.textContent = 'Checkout opens in a few days. To order now, write to support@roarstars.com.'; return; }
    try { await load(); if (!ready) { Paddle.Initialize({ token: PADDLE.token }); ready = true; }
      Paddle.Checkout.open({ items: [{ priceId: PADDLE.prices[b.dataset.buy], quantity: 1 }], customData: { app: b.dataset.buy },
        settings: { successUrl: location.origin + '/thanks/' } });
    } catch (e) { if (msg) msg.textContent = 'The checkout could not open. Please try again, or write to support@roarstars.com.'; }
  }));
})();
