// The theme `store`: the day over Today, Search, Share, the small bar of a product, and the card that opens into its page.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const day = $('[data-day]'); if (day) day.textContent = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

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

  const sh = $('.shr');
  if (sh) sh.addEventListener('click', async () => {
    const url = location.origin + location.pathname;
    try { if (navigator.share) await navigator.share({ title: sh.dataset.t, url }); else { await navigator.clipboard.writeText(url); const z = $('.pz small'), t = z.textContent; z.textContent = 'Link copied'; setTimeout(() => { z.textContent = t; }, 1800); } } catch (e) { /* closed without sharing */ }
  });

  const mini = $('.mini2'), head = $('.phd .ac');
  if (mini && head && window.IntersectionObserver) new IntersectionObserver(([e]) => { const on = !e.isIntersecting && e.boundingClientRect.top < 0; mini.classList.toggle('in', on); mini.inert = !on; mini.setAttribute('aria-hidden', String(!on)); }).observe(head);

  // on a phone the features open at their first group, not all at once
  const tab = $$('.own .tabs button')[1]; if (tab && innerWidth <= 700) tab.click();

  // the picture that was pressed is the picture on top of the next page
  document.addEventListener('click', (e) => { const a = e.target.closest('.ov,.la,.ft2'), i = a && $('.art', a); if (i) { $$('.art').forEach((x) => { x.style.viewTransitionName = ''; }); i.style.viewTransitionName = 'art'; } });
  const ban = $('.ban .art'); if (ban) ban.style.viewTransitionName = 'art';
})();
