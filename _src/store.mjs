// The theme `store`: the same shop set out like an app store (Alex, 29 Dec 2026). build.mjs hands every page to view(), which
// gives back the page in this theme; it is written under /themes/store/ and the Worker serves it when the theme is `store`.
// Products, prices and words come from build.mjs, shop.mjs, seo.mjs and guides.mjs: nothing is written twice here.
// CATS is the list of shelves: a new kind of product is one more line, and shows in the menu, the tabs, Search and its own page.
import { SEO } from './seo.mjs'
import { GUIDES } from './guides.mjs'
import { SHOP } from './shop.mjs'
import { HOW } from './how.mjs'
import { withIcons } from './icons.mjs'

export const CATS = [
  { slug: 'apps', name: 'Apps', say: 'For every day, on your computer and in the browser.', ks: ['mail', 'me', 'play', 'ref'], ic: 'apps', tab: 1, face: 'me' },
  { slug: 'plugins', name: 'Plugins', say: 'RoarFx, for DaVinci Resolve.', ks: ['edit', 'mask', 'zoom', 'lens'], ic: 'plug', tab: 1, face: 'lens' },
  { slug: 'online', name: 'Online', say: 'In the browser, nothing to install.', ks: ['pro', 'social'], ic: 'globe', tab: 1, face: 'social' },
]
// Today, from the top: a card of one product (k), or a card with a list (list). wide: the bigger of the two in a row on a computer.
const TODAY = [
  { k: 'edit' },
  { list: ['mail', 'me', 'play', 'ref'], h: 'Free apps for every day', say: 'No payment', href: '/apps/' },
  { k: 'pro', wide: 1 },
  { k: 'mask', wide: 1 },
  { list: ['zoom', 'lens'], h: 'Old cameras, old lenses', say: 'RoarFx for DaVinci Resolve', href: '/plugins/', art: 'zoom' },
  { k: 'social' },
  { k: 'me', wide: 1 },
]
const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`
const IC = {
  today: svg('<rect x="4.5" y="3" width="15" height="18" rx="3"/><path d="M8 7h8M8 11h8M8 15h4"/>'),
  apps: svg('<path d="M12 3l9 5-9 5-9-5zM3 12.5l9 5 9-5M3 16.800l9 5 9-5"/>'),
  plug: svg('<path d="M9 3v5M15 3v5M6 8h12v3a6 6 0 01-12 0zM12 17v4"/>'),
  globe: svg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18"/>'),
  search: svg('<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21"/>'),
  beta: svg('<path d="M9 3h6M10 3v6l-5.500 9.500A1.700 1.700 0 006 21h12a1.700 1.700 0 001.500-2.500L14 9V3M7.500 15h9"/>'),
  price: svg('<path d="M3 12V4a1 1 0 011-1h8l9 9-9 9zM7.500 7.500h.01"/>'),
  book: svg('<path d="M12 6c-2-1.700-5-2-8.500-2v14c3.500 0 6.500.3 8.500 2 2-1.700 5-2 8.500-2V4C17 4 14 4.300 12 6zM12 6v14"/>'),
  help: svg('<path d="M4 4h16v12h-9l-5 4v-4H4zM8 8.500h8M8 12h5"/>'),
  share: svg('<path d="M12 15V3M8 6.500L12 3l4 3.500M7 10H5v11h14V10h-2"/>'),
  any: svg('<rect x="2.500" y="4" width="15" height="11" rx="2"/><path d="M7 19h6M10 15v4"/><rect x="15.500" y="9" width="6" height="11" rx="1.500"/>'),
}

export function store({ PRODUCTS: P, BETA, V, page, STAR, URL_, MENU, bar, WHAT }) {
  const all = Object.keys(P)
  // a product nobody has put on a shelf still has a place
  const lost = all.filter((k) => !CATS.some((c) => c.ks.includes(k)))
  const cats = lost.length ? [...CATS, { slug: 'more', name: 'More', say: 'Everything else in the store.', ks: lost, ic: 'any', face: lost[0] }] : CATS
  const catOf = (k) => cats.find((c) => c.ks.includes(k))
  const beta = BETA.flatMap(([g, xs]) => xs.map(([k, n, d, h, pre = 'ROAR']) => ({ k, pre, name: n, one: d, href: h, g })))
  const wm = (p, t = 'span') => `<${t} class="w"><i>${p.pre}</i>${p.name}</${t}>`
  const icon = (k, cls = '') => `<img class="ic ${cls}" src="/img/i/${k}.webp?v=${V}" alt="" width="360" height="360" loading="lazy" decoding="async">`
  const paid = (p) => /^€/.test(p.price)
  // the capsule of a list: what it costs, or Get; it opens the product, where the plans are
  const cap = (p) => !p.act ? '<span class="cap off">Soon</span>' : `<a class="cap" data-act="${p.k}" href="${paid(p) ? p.href + '#plans' : p.act[1]}" aria-label="${paid(p) ? `${p.title}, ${p.price} ${p.per}` : `${p.act[0]}: ${p.title}`}">${paid(p) ? p.price : 'Get'}</a>`
  const row = (k) => { const p = P[k]; return `<li class="row" data-p="${k}"><a class="go" href="${p.href}">${icon(k)}<span class="tx">${wm(p)}<small data-one="${k}">${p.one}</small></span></a><span class="cp">${cap(p)}${paid(p) && p.act ? `<small>${/^a month/.test(p.per) ? 'a month' : 'once'}</small>` : ''}</span></li>` }
  const brow = (b) => `<li class="row"><a class="go" href="${b.href}">${icon(b.k)}<span class="tx">${wm(b)}<small>${b.one}</small></span></a><span class="cp"><a class="cap" href="${b.href}" aria-label="See ${(b.pre + b.name).toLowerCase()}">See</a></span></li>`
  const rows = (ks, cls = '') => `<ul class="rows ${cls}">${ks.map(row).join('')}</ul>`
  const photo = (p, first) => `<img class="art" src="/img/p/p-${p.img}.webp?v=${V}" alt=""${first ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`
  const shelf = (h, body, href, id) => `<section class="sh"${id ? ` id="${id}"` : ''}><div class="hd"><h2>${h}</h2>${href ? `<a href="${href}">See all</a>` : ''}</div>${body}</section>`
  const guideShelf = (gs, h = 'How to') => shelf(h, `<div class="rail gds">${gs.map((g) => `<a class="gd2" href="/guides/${g.slug}/">${icon(g.k[0])}<b>${g.h}</b></a>`).join('')}</div>`, '/guides/')

  // Today
  const story = (t, i) => {
    if (t.list) return `<article class="card lst${t.wide ? ' wide' : ''}"><a class="lh" href="${t.href}"><small>${t.say}</small><h2>${t.h}</h2></a>${rows(t.list)}${t.art ? `<a class="la" href="${P[t.art].href}" data-p="${t.art}" aria-label="${P[t.art].title}">${photo(P[t.art])}</a>` : ''}</article>`
    const p = P[t.k]
    return `<article class="card st${t.wide ? ' wide' : ''}" data-p="${t.k}"><a class="ov" href="${p.href}">${photo(p, i === 0)}<span class="tt"><small>${catOf(t.k).name}</small><h2 data-one="${t.k}">${p.one}</h2></span></a>${rows([t.k], 'ft1')}</article>`
  }
  const today = () => `<header class="hdr"><p class="day" data-day></p><p class="big">Today</p></header>
<div class="today"><article class="card lion wide"><img src="/img/p/h-lion2-s.webp" alt="A lion in profile, black and white, under a crown of melting gold" width="1600" height="895" fetchpriority="high"><div class="tt"><h1 class="w">${STAR}<span><i>ROAR</i>STARS</span></h1><p>${WHAT}</p></div></article>
${TODAY.map(story).join('\n')}</div>
${shelf('In beta', `<ul class="rows cols">${beta.slice(0, 6).map(brow).join('')}</ul>`, '/beta/')}
${guideShelf(GUIDES.slice(0, 8))}`

  // a shelf's own page
  const feat = (k, i) => { const p = P[k]; return `<a class="ft2" data-p="${k}" href="${p.href}"><small>${p.act ? p.offer ? `<span data-offer="${k}">${p.offer}</span>` : paid(p) ? `${p.price} ${p.per}` : 'Free' : 'Coming soon'}</small>${wm(p, 'b')}<span class="on2" data-one="${k}">${p.one}</span><span class="sc">${photo(p, i === 0)}<img class="ui" src="/img/p/u-${p.img}.webp?v=${V}" alt="${p.title} on the screen" loading="lazy" decoding="async"></span></a>` }
  const catPage = (c) => { const gs = GUIDES.filter((g) => g.k.some((k) => c.ks.includes(k))); return `<header class="hdr"><h1 class="big">${c.name}</h1><p class="sub">${c.say}</p></header>
<div class="rail fts">${c.ks.map(feat).join('')}</div>
${shelf(`All ${c.name === 'Online' ? 'online services' : c.name.toLowerCase()}`, rows(c.ks, 'cols'))}
${gs.length ? guideShelf(gs) : ''}` }
  const betaPage = () => `<header class="hdr"><h1 class="big">Beta</h1><p class="sub">Free to try while we finish them.</p></header>
${BETA.map(([g]) => shelf(g, `<ul class="rows cols">${beta.filter((b) => b.g === g).map(brow).join('')}</ul>`)).join('')}`
  // Search: the list is on the page, store.js only hides what does not match
  const words = (...x) => x.join(' ').toLowerCase().replace(/<[^>]+>/g, '').replace(/"/g, '')
  const searchPage = () => `<header class="hdr"><h1 class="big">Search</h1></header>
<form class="sf" action="/search/" role="search">${IC.search}<input type="search" name="q" placeholder="Apps, plugins and more" aria-label="Search the store" autocomplete="off" enterkeyhint="search"></form>
<div class="br"><h2>Browse</h2><div class="tiles">${[...cats.map((c) => [`/${c.slug}/`, c.name, P[c.face]?.img || c.ks[0]]), ['/beta/', 'Beta', 'cast'], ['/guides/', 'Guides', 'writer'], ['/pricing/', 'Prices', 'kit']].map(([h, n, i]) => `<a href="${h}"><img src="/img/p/p-${i}.webp?v=${V}" alt="" loading="lazy"><b>${n}</b></a>`).join('')}</div></div>
<div class="res"><h2>Everything</h2><ul class="rows cols">${all.map((k) => row(k).replace('<li ', `<li data-s="${words(P[k].title, P[k].one, P[k].where, catOf(k).name, SEO[k].desc, paid(P[k]) ? '' : 'free')}" `)).join('')}${beta.map((b) => brow(b).replace('<li ', `<li data-s="${words(b.pre + b.name, b.one, b.g, 'beta')}" `)).join('')}</ul>
<div class="gr2">${GUIDES.map((g) => `<a class="gl2" hidden data-s="${words(g.h, g.d)}" href="/guides/${g.slug}/">${icon(g.k[0])}<span>${g.h}</span></a>`).join('')}</div><p class="none" hidden aria-live="polite">Nothing matches. Try a shorter word, or <a href="/support/">ask us</a>.</p></div>`

  // a product
  const plans = (p) => { const s = SHOP[p.k]; if (!s?.plans || !p.act) return ''
    const [w0, a0, per0, good0, buy0] = s.plans[0]
    return `<section class="sh" id="plans"><div class="hd"><h2>${s.plans.length < 2 ? 'Get it' : 'Choose a plan'}</h2></div><article class="plan2"><div class="l">${s.plans.length < 2 ? '' : `<fieldset class="pick"><legend>Plan for ${p.title}</legend>${s.plans.map(([w, a, per, good, buy], i) => `<label><input type="radio" name="plan-${s.id}" value="${w.toLowerCase()}" data-a="${a}" data-per="${per}" data-good="${good}"${buy ? ` data-plan="${buy}"` : ''}${i ? '' : ' checked'}><span>${w}</span></label>`).join('')}</fieldset>`}<p class="cost" aria-live="polite"><b>${a0}</b><span>${per0}</span></p><p class="good">${good0}</p>${buy0 ? `<button class="pill g" type="button" data-act="${p.k}" data-buy="${buy0}" data-app="${p.app || 'roarfx-editing'}">${s.btn}</button>` : `<a class="pill g" data-act="${p.k}" href="${p.act[1]}">${s.btn}</a>`}<p class="fine">${s.fine}</p><p class="msg" aria-live="polite"></p></div><ul class="has">${s.has.map((x) => `<li>${x}</li>`).join('')}</ul></article>${p.say ? `<p class="say2">${p.say}</p>` : ''}</section>` }
  // a small tour of the app in pictures: a row on a computer, one after the other under the thumb on a phone
  const how = (p) => { const s = HOW[p.k]; if (!s) throw new Error(`how.mjs: no steps for ${p.k}`)
    return `<section class="sh how" id="how"><div class="hd"><h2>How it works</h2></div><ol class="hw n${s.length}">${s.map(([h, t], i) => `<li><img src="/img/how/${p.k}-${i + 1}.webp?v=${V}" alt="${p.title}: ${h}" width="800" height="450" loading="lazy" decoding="async"><b>${h}</b><span>${t}</span></li>`).join('')}</ol></section>` }
  const product = (p, classic) => {
    const x = SEO[p.k], c = catOf(p.k), own = p.k === 'pro' || p.k === 'edit' || p.k === 'mask' || p.k === 'zoom' || p.k === 'lens' || p.k === 'me' ? page('product-' + p.k) : '', gs = x.guides.map((g) => GUIDES.find((y) => y.slug === g))
    const badge = classic.match(/<div class="appstore-row".*?<\/div>/s)?.[0] || '', legal = classic.match(/href="([^"]+)">Privacy and terms</)?.[1]
    const pl = plans(p), main = !p.act ? '<span class="pill off">Coming soon</span>' : pl ? `<a class="pill g" data-act="${p.k}" href="#plans">${SHOP[p.k].plans.length < 2 ? SHOP[p.k].btn : 'Choose a plan'}</a>` : p.get ? `<a class="pill g" data-act="${p.k}" href="#get">Download</a>` : `<a class="pill g" data-act="${p.k}" href="${p.act[1]}">${p.act[0]}</a>`
    const facts = [['Price', p.price, p.per.replace(/ or €399.*/, '')], ['Kind', IC[c.ic], c.name], ['Works on', x.os.includes(',') ? IC.any : x.os === 'macOS' ? '<em>Mac</em>' : '<em>Web</em>', p.where], ...(paid(p) ? [['Refund', '14', 'days, the full amount']] : []), ['Made by', STAR, 'The Mad Lions']]
    const more = c.ks.filter((k) => k !== p.k).concat(all.filter((k) => !c.ks.includes(k))).slice(0, 6)
    return `<div class="mini2" aria-hidden="true" inert>${icon(p.k)}${wm(p)}${main}</div>
<div class="pp"><div class="ban">${photo(p, 1)}</div>
<header class="phd">${icon(p.k, 'xl').replace(' loading="lazy"', '')}<div>${wm(p, 'h1')}<p data-one="${p.k}">${p.one}</p><div class="ac">${main}<span class="pz">${p.price}<small>${p.per.replace(/^a month.*/, 'a month')}</small></span><button class="shr" type="button" aria-label="Share ${p.title}" data-t="${p.title}">${IC.share}</button></div></div></header>${badge}
<dl class="facts">${facts.map(([a, b, d]) => `<div><dt>${a}</dt><dd><b>${b}</b><span>${d}</span></dd></div>`).join('')}</dl>
<section class="sh pv"><div class="hd"><h2>Preview</h2></div><img src="/img/p/u-${p.img}.webp?v=${V}" alt="${p.title} on the screen" width="1600" height="${p.img === 'mail' ? 782 : 1000}"></section>
${how(p)}
<section class="sh ab"><div class="hd"><h2>${x.what}</h2></div>${x.about ? `<p class="lo">${x.about}</p>` : ''}<ul class="u">${p.u.map(([a, b]) => `<li><b>${a}</b>${b}</li>`).join('')}</ul>${p.more ? `<p class="mo"><a href="${p.more}">Everything it does</a></p>` : ''}</section>
${p.get ? `<section class="sh" id="get"><div class="hd"><h2>Download</h2></div><ul class="dl">${p.get.map(([a, h]) => `<li>${a}<a class="cap" data-act="${p.k}" href="${h}" aria-label="Download for ${a}">Get</a></li>`).join('')}</ul></section>` : ''}
${pl}${!pl && !p.act && p.say ? `<p class="say2">${p.say}</p>` : ''}
${own ? `<div class="own">${withIcons(p.k, own)}</div>` : ''}
${shelf('Questions', `<div class="qa">${x.faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>`)}
${shelf('Information', `<dl class="inf">${[['Seller', 'MAD LIONS LTD'], ['Kind', `<a href="/${c.slug}/">${c.name}</a>`], ['Works on', x.os], ["Price", p.price + (/^a month/.test(p.per) ? " " : ", ") + p.per], ...(paid(p) ? [['Refunds', '<a href="/refunds/">14 days, no questions asked</a>']] : []), ['Support', '<a href="/support/">support@roarstars.com</a>'], ...(legal ? [['Legal', `<a href="${legal}">Privacy and terms</a>`]] : [])].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`)}
${gs.length ? guideShelf(gs) : ''}
${shelf('You might also like', rows(more, 'cols'))}</div>` }

  // the frame: the menu both themes share (Alex, 29 Dec 2026: "leave the menu as it is and add to it what is needed"), with Today,
  // Guides and Search added and its groups opening this theme's own pages; tabs under the thumb on a phone
  const own = { '/#apps': '/apps/', '/#service': '/online/', '/#plugins': '/plugins/', '/#beta': '/beta/' }
  const menu = [['/', 'Today'], ...MENU.map(([h, ...r]) => [own[h] || h, ...r])]; menu.splice(menu.findIndex((m) => m[0] === '/support/'), 0, ['/guides/', 'Guides'])
  const find = `<a class="fi" href="/search/" aria-label="Search">${IC.search}</a>`
  const NAV = [['/', 'Today', 'today'], ...cats.map((c) => [`/${c.slug}/`, c.name, c.ic, c.tab])]
  const here = (path) => { const p = Object.values(P).find((y) => y.href === path); return p ? `/${catOf(p.k).slug}/` : path.startsWith('/guides/') ? '/guides/' : path }
  const frame = (path) => { const at = here(path), a = ([h, t, i]) => `<a href="${h}"${h === at ? ` class="on"${h === path ? ' aria-current="page"' : ''}` : ''}>${IC[i]}<span>${t}</span></a>`
    const tabs = [NAV[0], ...NAV.filter((n) => n[3]).slice(0, 3), ['/search/', 'Search', 'search']]
    return `${bar(1, menu, find).replaceAll(`<div class="mi"><a href="${at}"`, `<div class="mi"><a class="on" href="${at}"`)}
<nav class="tabs2" aria-label="Store tabs">${tabs.map(a).join('')}</nav>` }

  const view = (path, body) => {
    const p = Object.values(P).find((y) => y.href === path)
    let b = body, cls = 'pg'
    if (path === '/') b = today()
    else if (p) b = product(p, body)
    else if (extra[path]) b = body
    else {
      cls += ' plain'
      const g = GUIDES.find((y) => path === `/guides/${y.slug}/`)
      if (g) b = b.replace(/<section class="more">.*?<\/section>/s, shelf('The tool', rows(g.k, 'cols')))
    }
    return { frame: frame(path), body: `<div class="${cls}">${b}</div>` }
  }
  // pages only this theme has: path → title, description, body
  const extra = Object.fromEntries([...cats.map((c) => [`/${c.slug}/`, [`${c.name} · RoarStars`, c.say, catPage(c), '/#' + ({ online: 'service' }[c.slug] || c.slug)]]), ['/beta/', ['Beta · RoarStars', 'Free to try while we finish them.', betaPage(), '/#beta']], ['/search/', ['Search · RoarStars', 'Find an app, a plugin or a guide.', searchPage(), '/']]])
  return { view, extra }
}
