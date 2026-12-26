// The menu of the pages next to the home page (Lab, AiBSENT Studios): the same items, in the same order, as the home page.
// The order comes from Studio > Home page (site_settings.section_order), the sections switched off from
// site_settings.design.hidden, Shop only while a product is on sale (Alex, 26 Dec 2026: "when I go to the Lab, Lab changes place").
(function () {
  var IDS = ['work', 'services', 'about', 'clients', 'bts', 'shop', 'faq', 'contact']
  var nav = document.querySelector('.bar nav'); if (!nav) return
  function link(id) { return nav.querySelector('a[data-sec="' + id + '"]') }
  function order(o) {
    if (!Array.isArray(o) || !o.length) return
    o.filter(function (id) { return IDS.indexOf(id) > -1 }).concat(IDS.filter(function (id) { return o.indexOf(id) < 0 }))
      .forEach(function (id) { var a = link(id); if (a) nav.appendChild(a) })
  }
  var shopOff = false, shopHas = null // Shop shows with a product on sale and not switched off in Studio
  function shop() { var a = link('shop'); if (a) a.hidden = shopOff || !shopHas }
  function hide(d) {
    var off = d && Array.isArray(d.hidden) ? d.hidden : []
    IDS.forEach(function (id) { var a = link(id); if (a && id !== 'shop') a.hidden = off.indexOf(id) > -1 && !a.classList.contains('on') })
    shopOff = off.indexOf('shop') > -1; if (shopHas !== null || shopOff) shop()
  }
  function cached(k) { try { return JSON.parse(localStorage.getItem(k) || 'null') } catch (e) { return null } }
  function keep(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) {} }
  order(cached('tml_site_order')); hide(cached('tml_site_design'))
  function get(path) {
    return fetch('https://naibamqexcqnqhbbqafa.supabase.co/rest/v1/' + path, { headers: { apikey: 'sb_publishable_o1OB_ohozPq1Xr2jg2ZSHA_3GsusXFL' } })
      .then(function (r) { return r.ok ? r.json() : null })
  }
  get('site_settings?key=in.(section_order,design)&select=key,value').then(function (rows) {
    if (!Array.isArray(rows)) return
    var v = {}; rows.forEach(function (r) { v[r.key] = r.value })
    if (Array.isArray(v.section_order)) { order(v.section_order); keep('tml_site_order', v.section_order) }
    hide(v.design); keep('tml_site_design', v.design || {})
  }).catch(function () {})
  get('site_products?active=eq.true&select=id&limit=1').then(function (rows) {
    if (Array.isArray(rows)) { shopHas = rows.length > 0; shop() }
  }).catch(function () {})
})()
