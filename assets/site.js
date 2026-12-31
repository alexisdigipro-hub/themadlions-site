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
  // The shop: a plan on the switch changes the price, the words under it and what the button buys.
  document.querySelectorAll('.pick').forEach((f) => {
    const box = f.closest('article'), pick = () => {
      const r = f.querySelector('input:checked'); if (!r) return;
      box.querySelector('.cost b').textContent = r.dataset.a; box.querySelector('.cost span').textContent = r.dataset.per; box.querySelector('.good').textContent = r.dataset.good;
      const b = box.querySelector('[data-buy]'); if (b && r.dataset.plan) b.dataset.buy = r.dataset.plan;
    };
    f.addEventListener('change', pick); pick(); // the browser may bring back an older choice
  });
  // Paddle checkout. The token is the public client-side one. A product can be bought once its price is in prices.
  const PADDLE = { token: 'live_06a9e27377e3b67dfc441ecab5e', prices: { 'editpanel-month': 'pri_01maserbvfekxxm0abjsamxfq6', 'editpanel-year': 'pri_01masesb6pg8jde3gmkjvjw130', 'editpanel-lifetime': 'pri_01maqpzet0pnzxqa4qcqqe47an', 'roarfx-zoom-lifetime': 'pri_01maseycxzqjnpspb2dzep5qt8',
    'roarfilm-month': 'pri_01mb6pkvgwm4gzdw816fc8z83z', 'roarfilm-year': 'pri_01mb6pn0cffg08jt5afrppt9tz', 'roarfilm-lifetime': 'pri_01mb6pnzbhyezqjw4nevhk2ypa' } };
  let ready = false;
  const load = () => new Promise((ok, no) => { if (window.Paddle) return ok(); const s = document.createElement('script');
    s.src = 'https://cdn.paddle.com/paddle/v2/paddle.js'; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  document.querySelectorAll('[data-buy]').forEach((b) => b.addEventListener('click', async () => {
    const msg = b.closest('.hero, .end, main').querySelector('.msg');
    if (!PADDLE || !PADDLE.prices[b.dataset.buy]) { if (msg) msg.textContent = 'Checkout is not open yet. Online orders through Paddle are coming soon.'; return; }
    try { await load(); if (!ready) { Paddle.Initialize({ token: PADDLE.token }); ready = true; }
      Paddle.Checkout.open({ items: [{ priceId: PADDLE.prices[b.dataset.buy], quantity: 1 }], customData: { app: b.dataset.app || b.dataset.buy },
        settings: { successUrl: location.origin + '/thanks/' } });
    } catch (e) { if (msg) msg.textContent = 'The checkout could not open. Please try again, or write to support@roarstars.com.'; }
  }));
  // /checkout/?_ptxn=txn_...: an order made elsewhere (RoarTransfer Pro, RoarMe Pro, known by its price, and with &for=mask RoarFx Mask, for the signed-in account). Paddle.js opens it by itself.
  const co = document.getElementById('co');
  if (co) (async () => {
    const say = (h, t, done) => { co.querySelector('h1').textContent = h; co.querySelector('.date').textContent = t; if (done) co.querySelector('.go').hidden = false; };
    const ME = ['pri_01maseheda3ayc8f1dp7jayeq1', 'pri_01masej672w1e9rxhgr9v6c410'];
    let from = 'RoarTransfer', what = 'Pro';
    const of = (name, url, opens) => { from = name; what = opens; const a = co.querySelector('.go a'); a.href = url; a.textContent = 'Open ' + name; };
    if (new URLSearchParams(location.search).get('for') === 'mask') of('RoarFx Mask', 'https://themadlions.com/lab/roarmask/', 'RoarFx Mask');
    const no = () => say('Checkout', 'There is no order to pay here.', true);
    if (!/^txn_/.test(new URLSearchParams(location.search).get('_ptxn') || '')) return no();
    if (!PADDLE) return say('Not open yet', 'Online orders through Paddle are coming soon.', true);
    try {
      await load(); let paid = false;
      Paddle.Initialize({ token: PADDLE.token, checkout: { settings: { displayMode: 'overlay', theme: 'dark', allowLogout: false } }, eventCallback: (e) => {
        if (e.data && (e.data.items || []).some((i) => ME.includes(i.price_id))) of('RoarMe', 'https://roarme.app/app/#pro', 'RoarMe Pro');
        if (e.name === 'checkout.loaded') say('Your order', 'The checkout is open.');
        if (e.name === 'checkout.completed') { paid = true; say('Thank you', `Your payment went through. ${what} opens on your account within a minute, and Paddle sends your receipt.`, true); }
        if (e.name === 'checkout.closed' && !paid) say('Nothing was charged', `You closed the checkout. You can start again from ${from} whenever you like.`, true);
      } });
    } catch (e) { say('The checkout could not open', 'Please try again, or write to support@roarstars.com.', true); }
  })();
})();
