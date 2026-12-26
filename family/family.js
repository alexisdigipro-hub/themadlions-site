// The menu of a phone, and the family's words in the page's language (scripts/family.mjs writes them, both languages on each)
(function () {
  var h = document.documentElement, bar = document.getElementById('bar'), b = bar && bar.querySelector('.fam-mb')
  function open(o) { h.classList.toggle('fam-open', o); b.setAttribute('aria-expanded', o) }
  if (b) {
    b.addEventListener('click', function () { open(!h.classList.contains('fam-open')) })
    document.addEventListener('click', function (e) { if (h.classList.contains('fam-open') && (e.target.closest('#bar nav a') || !e.target.closest('#bar'))) open(false) })
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && h.classList.contains('fam-open')) { open(false); b.focus() } })
  }
  // the page's menu: a pill at the top of the page, the full width once it scrolls
  var m = document.querySelector('.fam-menu')
  if (m) {
    var pill = function () { var w = 0; m.querySelectorAll('nav').forEach(function (n) { w += n.offsetWidth }); if (w) m.style.setProperty('--pw', w + 14 + 'px') }
    var roll = function () { m.classList.toggle('solid', scrollY > 24) }
    pill(); roll(); addEventListener('scroll', roll, { passive: true }); addEventListener('resize', pill)
    if (window.ResizeObserver) m.querySelectorAll('nav').forEach(function (n) { new ResizeObserver(pill).observe(n) })
  }
  function words() {
    var l = h.lang === 'el' ? 'el' : 'en'
    document.querySelectorAll('.doors [data-en], .famfoot [data-en]').forEach(function (n) { n.textContent = n.dataset[l] })
  }
  words()
  new MutationObserver(words).observe(h, { attributes: true, attributeFilter: ['lang'] })
})()
