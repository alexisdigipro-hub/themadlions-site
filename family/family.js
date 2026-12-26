// The menu of a phone, and the family's words in the page's language (scripts/family.mjs writes them, both languages on each)
(function () {
  var h = document.documentElement, bar = document.getElementById('bar'), b = bar && bar.querySelector('.fam-mb')
  function open(o) { h.classList.toggle('fam-open', o); b.setAttribute('aria-expanded', o) }
  if (b) {
    b.addEventListener('click', function () { open(!h.classList.contains('fam-open')) })
    document.addEventListener('click', function (e) { if (h.classList.contains('fam-open') && (e.target.closest('#bar nav a') || !e.target.closest('#bar'))) open(false) })
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && h.classList.contains('fam-open')) { open(false); b.focus() } })
  }
  function words() {
    var l = h.lang === 'el' ? 'el' : 'en'
    document.querySelectorAll('.doors [data-en], .famfoot [data-en]').forEach(function (n) { n.textContent = n.dataset[l] })
  }
  words()
  new MutationObserver(words).observe(h, { attributes: true, attributeFilter: ['lang'] })
})()
