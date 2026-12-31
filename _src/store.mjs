// The theme `store`: the same shop set out like an app store (Alex, 29 Dec 2026). build.mjs hands every page to view(), which
// gives back the page in this theme; it is written under /themes/store/ and the Worker serves it when the theme is `store`.
// Products, prices and words come from build.mjs, shop.mjs, seo.mjs and guides.mjs: nothing is written twice here.
// CATS is the list of shelves: a new kind of product is one more line, and shows in the menu, the tabs, Search and its own page.
import { existsSync } from 'node:fs'
import { SEO } from './seo.mjs'
import { GUIDES } from './guides.mjs'
import { SHOP } from './shop.mjs'
import { HOW } from './how.mjs'
import { TOUR, tourHtml } from './tour.mjs'
import { withIcons } from './icons.mjs'

export const CATS = [
  { slug: 'apps', name: 'Apps', say: 'For every day, on your computer and in the browser.', ks: ['mail', 'me', 'play', 'ref'], ic: 'apps', tab: 1, face: 'me' },
  { slug: 'plugins', name: 'Plugins', say: 'For DaVinci Resolve Studio on a Mac, made by people who edit in it.', ks: ['edit', 'film', 'mask', 'zoom', 'lens'], ic: 'plug', tab: 1, face: 'lens' },
  { slug: 'online', name: 'Online', say: 'In the browser, nothing to install.', ks: ['pro', 'social', 'ordino'], ic: 'globe', tab: 1, face: 'social' },
]
// The categories (Alex, 29 Dec 2026: "maybe it should have categories too, like in the App Store"): what a thing is for, across the
// shelves, so one product may stand in two. ks: products; no beta here (Alex, 31 Dec 2026). Goods that are not apps get a line of their own here,
// the day there are any. A product with no category, or a category with fewer than two things in it, stops the build.
// RoarAiLookFixer is put in by the Worker (_src/worker.js), also in video, ai and free.
const TOPICS = [
  { slug: 'video', name: 'Video', say: 'Cut it, grade it, play it.', ks: ['edit', 'film', 'zoom', 'lens', 'mask', 'play'], ic: 'video', art: 'edit' },
  { slug: 'photo', name: 'Photo', say: 'Show pictures, pick them, put them in order.', ks: ['pro', 'ref'], ic: 'photo', art: 'photos' },
  { slug: 'music', name: 'Music and sound', say: 'Hear every version, and send it.', ks: ['play', 'pro'], ic: 'music', art: 'play' },
  { slug: 'people', name: 'Mail and people', say: 'Write, talk, find each other.', ks: ['mail', 'me', 'social'], ic: 'people', art: 'me' },
  { slug: 'work', name: 'Plan and share', say: 'The plan, the files and the answers in one place.', ks: ['me', 'pro', 'ordino'], ic: 'work', art: 'ordino' },
  { slug: 'ai', name: 'For AI', say: 'Get a character or a shot ready for AI models.', ks: ['ref'], ic: 'ai', art: 'ref' },
  { slug: 'free', name: 'Free', say: 'No payment to start.', ks: ['mail', 'me', 'play', 'ref', 'social', 'ordino'], ic: 'free', art: 'mail' },
]
// The first page (Alex, 31 Dec 2026: no row of category buttons; "more open and more commercial"): under the slider the same three
// shelves as in the menu, every product a large photograph, what it does for you, its price and a button. The paid ones get the most
// room: `wide` takes the whole width, `n` is how many stand in a row. A product missing here, or here twice, stops the build; what is
// not out yet is only named under its shelf. RoarAiLookFixer comes from the Worker, after RoarZoom, and in the slider after RoarRef.
const FIRST = [
  { c: 'plugins', h: 'For DaVinci Resolve', say: 'Press a button, get your evening back.', n: 2, wide: 'film', ks: ['film', 'edit', 'mask', 'zoom', 'lens'] },
  { c: 'online', h: 'Online', say: 'Open it in the browser. Nothing to install.', n: 2, wide: 'pro', ks: ['pro', 'social', 'ordino'] },
  { c: 'apps', h: 'Apps', say: 'Good every day, and free to start.', n: 4, ks: ['mail', 'me', 'play', 'ref'] },
]
// what a product does for you, on the first page only
const WHY = {
  film: 'Pick a film. Your shot takes its colour and its grain.',
  edit: 'Sync, cut and match your colours, one press each.', mask: 'Your video in the shape of every LED screen.', zoom: 'Zooms that feel shot by hand, on any clip.',
  pro: 'Send the big files. Get the notes on the exact frame.', social: 'Show your work and find your next crew.', ordino: 'Where, when and with whom, in one link.',
  mail: 'All your mail in one calm, private place.', me: 'Chats, calls and whole projects together.', play: 'Drop in a video or a song, and it plays.', ref: 'One character, every angle, ready for AI.',
}
const SLIDES = ['edit', 'film', 'mask', 'zoom', 'ref', 'mail', 'me', 'social', 'pro', 'ordino', 'play']
// The band of RoarFilm, before and after over the whole width (Alex, 31 Dec 2026). It goes on with the day RoarFilm goes on sale: true.
const FILM = true
const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`
const IC = {
  home: svg('<path d="M3.500 11.500L12 4l8.500 7.500M6 9.500V20h12V9.500M10 20v-5.500h4V20"/>'),
  apps: svg('<path d="M12 3l9 5-9 5-9-5zM3 12.5l9 5 9-5M3 16.800l9 5 9-5"/>'),
  plug: svg('<path d="M9 3v5M15 3v5M6 8h12v3a6 6 0 01-12 0zM12 17v4"/>'),
  globe: svg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18"/>'),
  search: svg('<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21"/>'),
  beta: svg('<path d="M9 3h6M10 3v6l-5.500 9.500A1.700 1.700 0 006 21h12a1.700 1.700 0 001.500-2.500L14 9V3M7.500 15h9"/>'),
  price: svg('<path d="M3 12V4a1 1 0 011-1h8l9 9-9 9zM7.500 7.500h.01"/>'),
  book: svg('<path d="M12 6c-2-1.700-5-2-8.500-2v14c3.500 0 6.500.3 8.500 2 2-1.700 5-2 8.500-2V4C17 4 14 4.300 12 6zM12 6v14"/>'),
  help: svg('<path d="M4 4h16v12h-9l-5 4v-4H4zM8 8.500h8M8 12h5"/>'),
  video: svg('<rect x="2.500" y="6" width="13" height="12" rx="2.500"/><path d="M15.500 10.500l6-3.500v10l-6-3.500"/>'),
  photo: svg('<rect x="3" y="4.500" width="18" height="15" rx="2.500"/><circle cx="8.500" cy="9.500" r="1.700"/><path d="M3.500 17l5-4.500 3.500 3 3.500-4 5 5"/>'),
  music: svg('<path d="M9 17.500V5.500l11-2v12"/><circle cx="6.500" cy="17.500" r="2.500"/><circle cx="17.500" cy="15.500" r="2.500"/>'),
  people: svg('<circle cx="9" cy="8.500" r="3.500"/><path d="M2.500 20c.3-4 2.800-6 6.500-6s6.200 2 6.500 6M15.500 5.300a3.500 3.500 0 010 6.400M17.500 14.300c2.400.7 3.800 2.600 4 5.700"/>'),
  work: svg('<rect x="4" y="4.500" width="16" height="16.500" rx="2.500"/><path d="M9 3v3M15 3v3M8 13l2.700 2.700L16 10.500"/>'),
  ai: svg('<path d="M11 4l1.900 5.100L18 11l-5.100 1.900L11 18l-1.900-5.100L4 11l5.100-1.900zM18.500 15.500v5M16 18h5"/>'),
  free: svg('<path d="M4 11h16v9.500H4zM3 7h18v4H3zM12 7v13.500M12 7C9 7 7 6 7 4.500S8.700 2.500 10 3.500 12 7 12 7s.7-2.500 2-3.500 3-.5 3 1S15 7 12 7"/>'),
  share: svg('<path d="M12 15V3M8 6.500L12 3l4 3.500M7 10H5v11h14V10h-2"/>'),
  any: svg('<rect x="2.500" y="4" width="15" height="11" rx="2"/><path d="M7 19h6M10 15v4"/><rect x="15.500" y="9" width="6" height="11" rx="1.500"/>'),
}

export function store({ PRODUCTS: P, BETA, V, page, STAR, URL_, MENU, bar }) {
  const all = Object.keys(P)
  // a product nobody has put on a shelf still has a place
  const lost = all.filter((k) => !CATS.some((c) => c.ks.includes(k)))
  const cats = lost.length ? [...CATS, { slug: 'more', name: 'More', say: 'Everything else in the store.', ks: lost, ic: 'any', face: lost[0] }] : CATS
  const catOf = (k) => cats.find((c) => c.ks.includes(k))
  for (const k of all) if (!TOPICS.some((t) => t.ks.includes(k))) throw new Error(`store.mjs: ${k} is in no category`)
  const beta = BETA.flatMap(([g, xs]) => xs.map(([k, n, d, h, pre = 'ROAR']) => ({ k, pre, name: n, one: d, href: h, g })))
  const wm = (p, t = 'span') => `<${t} class="w"><i>${p.pre}</i>${p.name}</${t}>`
  const icon = (k, cls = '') => `<img class="ic ${cls}" src="/img/i/${k}.webp?v=${V}" alt="" width="360" height="360" loading="lazy" decoding="async">`
  const paid = (p) => /^€/.test(p.price)
  // the capsule of a list: what it costs, or Get; it opens the product, where the plans are
  const cap = (p) => !p.act ? '<span class="cap off">Soon</span>' : `<a class="cap" data-act="${p.k}" href="${paid(p) ? p.href + '#plans' : p.act[1]}" aria-label="${paid(p) ? `${p.title}, ${p.price} ${p.per}` : `${p.act[0]}: ${p.title}`}">${paid(p) ? p.price : 'Get'}</a>`
  const row = (k) => { const p = P[k]; return `<li class="row" data-p="${k}"><a class="go" href="${p.href}">${icon(k)}<span class="tx">${wm(p)}<small data-one="${k}">${p.one}</small></span></a><span class="cp">${cap(p)}${paid(p) && p.act ? `<small>${/^a month/.test(p.per) ? 'a month' : 'once'}</small>` : ''}</span></li>` }
  const brow = (b) => `<li class="row"><a class="go" href="${b.href}">${icon(b.k)}<span class="tx">${wm(b)}<small>${b.one}</small></span></a><span class="cp"><a class="cap" href="${b.href}" aria-label="See ${(b.pre + b.name).toLowerCase()}, in beta">See</a></span></li>`
  const rows = (ks, cls = '') => `<ul class="rows ${cls}">${ks.map(row).join('')}</ul>`
  const big = (f, sizes) => ` srcset="/img/${f}-m.webp?v=${V} 1280w, /img/${f}.webp?v=${V} 2720w"${sizes ? ` sizes="${sizes}"` : ''}`
  const photo = (p, first) => `<img class="art" src="/img/p/p-${p.img}.webp?v=${V}" alt=""${first ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`
  const shelf = (h, body, href, id) => `<section class="sh"${id ? ` id="${id}"` : ''}><div class="hd"><h2>${h}</h2>${href ? `<a href="${href}">See all</a>` : ''}</div>${body}</section>`
  // every guide has its own picture, img/g/<slug>.webp (240x240); without one it shows its product's
  const gpic = (g) => existsSync(new URL(`../img/g/${g.slug}.webp`, import.meta.url)) ? `<img class="ic" src="/img/g/${g.slug}.webp?v=${V}" alt="" width="240" height="240" loading="lazy" decoding="async">` : icon(g.k[0])
  const guideShelf = (gs, h = 'How to') => shelf(h, `<div class="rail gds">${gs.map((g) => `<a class="gd2" href="/guides/${g.slug}/">${gpic(g)}<b>${g.h}</b></a>`).join('')}</div>`, '/guides/')

  // the categories in one line, on Today, on the shelves and on their own pages
  const chips = (now) => `<nav class="chips" aria-label="Categories">${TOPICS.map((t) => `<a href="/category/${t.slug}/"${t.slug === now ? ' class="on" aria-current="page"' : ''}>${IC[t.ic]}${t.name}</a>`).join('')}</nav>`
  const topicPage = (t) => { const gs = GUIDES.filter((g) => t.ks.includes(g.k[0])).slice(0, 8)
    if (t.ks.length + (t.slug === 'ai') < 2) throw new Error(`store.mjs: the category ${t.slug} is almost empty`)
    return `<header class="hdr"><p class="day">Category</p><h1 class="big">${t.name}</h1><p class="sub">${t.say}</p></header>
${chips(t.slug)}
<div class="rail fts${t.ks.length === 1 ? ' one' : t.ks.length === 3 ? ' n3' : ''}">${t.ks.map(feat).join('')}</div>
${shelf('In the shop', rows(t.ks, 'cols'))}
${gs.length ? guideShelf(gs) : ''}` }

  // the first page
  const stand = FIRST.flatMap((f) => f.ks)
  for (const k of all) if (stand.filter((x) => x === k).length !== 1) throw new Error(`store.mjs: ${k} must stand once on the first page (FIRST)`)
  for (const k of all) if (P[k].act && !(SLIDES.includes(k) && WHY[k])) throw new Error(`store.mjs: ${k} is on sale and needs a place in SLIDES and a line in WHY`)
  // RoarFilm's large pictures: 2720 for wide and Retina screens, 1280 (-m) for a phone. Made by /mnt/project-files/roarfilm/source/big.py
  const tile = (k, w) => { const p = P[k]; return `<li class="til${w ? ' wide' : ''}" data-p="${k}"><a class="go" href="${p.href}"><span class="im"><img src="/img/h/${k}.webp?v=${V}"${k === 'film' ? big('h/film', '(max-width:700px) 92vw, min(94vw,1600px)') : ''} alt="" width="1280" height="720" loading="lazy" decoding="async"></span>${wm(p)}<span class="wy">${WHY[k]}</span></a><span class="cp">${cap(p).replace('>Get</a>', '>Get it free</a>')}${paid(p) ? `<small>${/^a month/.test(p.per) ? 'a month' : 'once, yours to keep'}</small>` : `<small>${k === 'me' ? 'Pro €4.99 a month' : k === 'ref' ? 'up to 10 characters' : 'no payment'}</small>`}</span></li>` }
  const shop3 = (f) => { const c = cats.find((x) => x.slug === f.c || x.name.toLowerCase() === f.c) || CATS.find((x) => x.slug === f.c), soon = f.ks.filter((k) => !P[k].act)
    return `<section class="g3" id="${f.c}"><h2><a href="/${c.slug}/">${f.h}</a></h2><p>${f.say}</p><ul class="tls n${f.n}">${f.ks.filter((k) => P[k].act).map((k) => tile(k, k === f.wide)).join('\n')}</ul>${soon.length ? `<p class="sn">Coming soon: ${soon.map((k) => `<a href="${P[k].href}">${P[k].title}</a>`).join(', ')}</p>` : ''}</section>` }
  const film = () => !FILM ? '' : `<section class="fb"><h2 class="w"><i>ROAR</i>FILM</h2><p>Your digital footage, on film.</p><span class="cp"><a class="cap" href="/products/roarfilm/">See RoarFilm</a><small>from €35 a month</small></span>
<div class="fx"><img src="/img/h/film-b.webp?v=${V}"${big('h/film-b', '(max-width:700px) 230vw, 100vw')} alt="A couple by a car at sunset, as the camera shot it" width="1920" height="1084" loading="lazy" decoding="async"><div class="fc"><img src="/img/h/film-a.webp?v=${V}"${big('h/film-a', '(max-width:700px) 230vw, 100vw')} alt="The same shot with a look of RoarFilm" width="1920" height="1084" loading="lazy" decoding="async"></div><i></i><span>Before</span><span>After</span><input type="range" min="0" max="100" step=".1" value="50" aria-label="Before and after, RoarFilm"></div></section>`
  // the top (Alex, 31 Dec 2026): the lion without its background (img/p/lion-cut*.webp), fading out behind the menu and under the
  // slider; then the finished products in depth, each with its own screen (img/s/l-<key>.webp 1600x1000 and m-<key>.webp 900, with
  // their round corners in the picture itself: Safari then moves them without painting). --d is how many places a
  // product stands from the middle; store.js moves it and builds the row of icons.
  const slide = (p, i) => `<li class="sd" data-p="${p.k}" style="--d:${i}"><a class="sx" href="${p.href}" tabindex="-1" aria-hidden="true"><img class="su" src="/img/s/l-${p.k}.webp?v=${V}" srcset="/img/s/m-${p.k}.webp?v=${V} 900w, /img/s/l-${p.k}.webp?v=${V} 1600w" sizes="(max-width:1000px) 78vw, 920px" alt="" width="1600" height="1000" decoding="async"${i ? ' fetchpriority="low"' : ''}></a><div class="cx"><a class="nm" href="${p.href}">${wm(p)}</a><span class="o" data-one="${p.k}">${p.one}</span>${row(p.k).match(/<span class="cp">.*(?=<\/li>)/s)[0].replace('</a></span>', '</a><small>free</small></span>')}</div></li>`
  const today = () => `<section class="sl"><img class="lb" src="/img/p/lion-cut.webp?v=${V}" srcset="/img/p/lion-cut-s.webp?v=${V} 900w, /img/p/lion-cut.webp?v=${V} 1800w" sizes="(max-width:700px) 540px, 1200px" alt="" width="1800" height="1119" fetchpriority="high"><div class="lt"><h1 class="w">${STAR}<span><i>ROAR</i>STARS</span></h1><p>Shop the stars. Some shine for free.</p></div></section>
<section class="sw" aria-roledescription="carousel" aria-label="The products, one by one"><ul class="sr" tabindex="0">${(() => { const on = SLIDES.map((k) => P[k]).filter((p) => p.act); return on.map((p, i) => slide(p, i > on.length / 2 ? i - on.length : i)).join('\n') })()}</ul><div class="dk"></div></section>
${FIRST.map(shop3).join('\n')}
<p class="fre"><a href="/category/free/">See everything free</a></p>
${film()}
${guideShelf(GUIDES.slice(0, 8))}
${shelf('Still in beta', `<div class="bt">${beta.map((b) => `<a href="${b.href}">${icon(b.k)}${wm(b)}</a>`).join('')}</div>`, '/beta/')}`

  // a shelf's own page
  const feat = (k, i) => { const p = P[k]; return `<a class="ft2" data-p="${k}" href="${p.href}"><small>${p.act ? p.offer ? `<span data-offer="${k}">${p.offer}</span>` : paid(p) ? `${p.price} ${p.per}` : 'Free' : 'Coming soon'}</small>${wm(p, 'b')}<span class="on2" data-one="${k}">${p.one}</span><span class="sc">${photo(p, i === 0)}<img class="ui" src="/img/p/u-${p.img}.webp?v=${V}" alt="${p.title} on the screen" loading="lazy" decoding="async"></span></a>` }
  const catPage = (c) => { const gs = GUIDES.filter((g) => g.k.some((k) => c.ks.includes(k))); return `<header class="hdr"><h1 class="big">${c.name}</h1><p class="sub">${c.say}</p></header>
${chips()}
<div class="rail fts${c.ks.length === 3 ? ' n3' : ''}">${c.ks.map(feat).join('')}</div>
${shelf(`All ${c.name === 'Online' ? 'online services' : c.name.toLowerCase()}`, rows(c.ks, 'cols'))}
${gs.length ? guideShelf(gs) : ''}` }
  const betaPage = () => `<header class="hdr"><h1 class="big">Beta</h1><p class="sub">Free to try while we finish them.</p></header>
${BETA.map(([g]) => shelf(g, `<ul class="rows cols">${beta.filter((b) => b.g === g).map((b) => brow(b)).join('')}</ul>`)).join('')}`
  // Search: the list is on the page, store.js only hides what does not match
  const words = (...x) => x.join(' ').toLowerCase().replace(/<[^>]+>/g, '').replace(/"/g, '')
  const searchPage = () => `<header class="hdr"><h1 class="big">Search</h1></header>
<form class="sf" action="/search/" role="search">${IC.search}<input type="search" name="q" placeholder="Apps, plugins and more" aria-label="Search the store" autocomplete="off" enterkeyhint="search"></form>
<div class="br"><h2>Categories</h2><div class="tiles">${TOPICS.map((t) => `<a href="/category/${t.slug}/"><img src="/img/p/p-${P[t.art]?.img || t.art}.webp?v=${V}" alt="" loading="lazy" decoding="async"><b>${t.name}</b></a>`).join('')}</div><h2>Shelves</h2><div class="tiles">${[...cats.map((c) => [`/${c.slug}/`, c.name, P[c.face]?.img || c.ks[0]]), ['/guides/', 'Guides', 'writer'], ['/pricing/', 'Prices', 'kit']].map(([h, n, i]) => `<a href="${h}"><img src="/img/p/p-${i}.webp?v=${V}" alt="" loading="lazy"><b>${n}</b></a>`).join('')}</div></div>
<div class="res"><h2>Everything</h2><ul class="rows cols">${all.map((k) => row(k).replace('<li ', `<li data-s="${words(P[k].title, P[k].one, P[k].where, catOf(k).name, ...TOPICS.filter((t) => t.ks.includes(k)).map((t) => t.name), SEO[k].desc, paid(P[k]) ? '' : 'free')}" `)).join('')}</ul>
<div class="gr2">${GUIDES.map((g) => `<a class="gl2" hidden data-s="${words(g.h, g.d)}" href="/guides/${g.slug}/">${gpic(g)}<span>${g.h}</span></a>`).join('')}</div><p class="none" hidden aria-live="polite">Nothing matches. Try a shorter word, or <a href="/support/">ask us</a>.</p></div>`

  // the free trial: the same installer, without a key the plugin puts its mark on the picture
  const trial = (p) => `<section class="sh try" id="try"><div class="hd"><h2>Try it free</h2></div><div class="tryb"><p>The whole plugin, with a watermark on the picture and no time limit.<br>Buy a licence when you like it: the watermark goes and Export LUT opens.</p><a class="pill g" href="${p.trial}" download>Download ${p.title}</a><ol><li><b>Install</b>Open the file you downloaded and follow the steps.</li><li><b>Open Resolve</b>If it was open, close it and open it again.</li><li><b>Pick a look</b>Effects, OpenFX, RoarFx, RoarFilm. Drop it on a clip.</li></ol><p class="fine">For DaVinci Resolve Studio on a Mac. No email, no card.</p></div></section>`
  // a product
  const plans = (p) => { const s = SHOP[p.k]; if (!s?.plans || !p.act) return ''
    const [w0, a0, per0, good0, buy0] = s.plans[0]
    return `<section class="sh" id="plans"><div class="hd"><h2>${s.plans.length < 2 ? 'Get it' : 'Choose a plan'}</h2></div><article class="plan2"><div class="l">${s.plans.length < 2 ? '' : `<fieldset class="pick"><legend>Plan for ${p.title}</legend>${s.plans.map(([w, a, per, good, buy], i) => `<label><input type="radio" name="plan-${s.id}" value="${w.toLowerCase()}" data-a="${a}" data-per="${per}" data-good="${good}"${buy ? ` data-plan="${buy}"` : ''}${i ? '' : ' checked'}><span>${w}</span></label>`).join('')}</fieldset>`}<p class="cost" aria-live="polite"><b>${a0}</b><span>${per0}</span></p><p class="good">${good0}</p>${buy0 ? `<button class="pill g" type="button" data-act="${p.k}" data-buy="${buy0}" data-app="${p.app || 'roarfx-editing'}">${s.btn}</button>` : `<a class="pill g" data-act="${p.k}" href="${p.act[1]}">${s.btn}</a>`}<p class="fine">${s.fine}</p><p class="msg" aria-live="polite"></p></div><ul class="has">${s.has.map((x) => `<li>${x}</li>`).join('')}</ul></article>${p.say ? `<p class="say2">${p.say}</p>` : ''}</section>${p.trial ? trial(p) : ''}` }
  // a small tour of the app in pictures: a row on a computer, one after the other under the thumb on a phone
  const how = (p) => { const s = HOW[p.k]; if (!s) throw new Error(`how.mjs: no steps for ${p.k}`)
    return `<section class="sh how" id="how"><div class="hd"><h2>How it works</h2></div><ol class="hw n${s.length}">${s.map(([h, t], i) => `<li><img src="/img/how/${p.k}-${i + 1}.webp?v=${V}" alt="${p.title}: ${h}" width="800" height="450" loading="lazy" decoding="async"><b>${h}</b><span>${t}</span></li>`).join('')}</ol></section>` }
  // RoarFilm opens in a cinema: a black and white picture, and the light of the projector brings the look. store.js moves the light
  const WIDE = '(max-width:700px) 190vh, max(100vw,178vh)'
  const LOOKS = [['rich', 'Rich Colour'], ['06', 'Golden Hour'], ['07', 'Cold Thriller'], ['15', 'Silent Film']]
  const beam = (p, inside) => `<section class="bm"><div class="bs"><img src="/img/t/film-b27.webp?v=${V}"${big('t/film-b27', WIDE)} alt="A man alone in an old cinema, in black and white" width="1920" height="1084" fetchpriority="high"><img class="lit" src="/img/t/film-b${LOOKS[0][0]}.webp?v=${V}"${big('t/film-b' + LOOKS[0][0], WIDE)} alt="The same cinema in the light of the projector, with a film look of RoarFilm" width="1920" height="1084"><div class="bw">${inside}<div class="lk" role="group" aria-label="Looks on this picture" hidden>${LOOKS.map(([n, t], i) => `<button type="button" data-src="/img/t/film-b${n}.webp?v=${V}"${big('t/film-b' + n, '').replace(' srcset', ' data-set')} aria-pressed="${!i}">${t}</button>`).join('')}</div></div></div></section>
`
  const product = (p, classic) => {
    const x = SEO[p.k], c = catOf(p.k), tr = TOUR[p.k], own = p.k === 'pro' || p.k === 'edit' || p.k === 'mask' || p.k === 'zoom' || p.k === 'film' || p.k === 'lens' || p.k === 'me' ? page('product-' + p.k) : '', gs = x.guides.map((g) => GUIDES.find((y) => y.slug === g))
    const badge = classic.match(/<div class="appstore-row".*?<\/div>/s)?.[0] || '', legal = classic.match(/href="([^"]+)">Privacy and terms</)?.[1]
    const pl = plans(p), main = !p.act ? '<span class="pill off">Coming soon</span>' : pl ? `<a class="pill g" data-act="${p.k}" href="#plans">${SHOP[p.k].plans.length < 2 ? SHOP[p.k].btn : 'Choose a plan'}</a>` : p.get ? `<a class="pill g" data-act="${p.k}" href="#get">Download</a>` : `<a class="pill g" data-act="${p.k}" href="${p.act[1]}">${p.act[0]}</a>`
    const facts = [['Price', p.price, p.per.replace(/ or €\d+ lifetime.*/, '')], ['Kind', IC[c.ic], c.name], ['Works on', x.os.includes(',') ? IC.any : x.os === 'macOS' ? '<em>Mac</em>' : '<em>Web</em>', p.where], ...(paid(p) ? [['Refund', '14', 'days, the full amount']] : []), ['Made by', STAR, 'The Mad Lions']]
    const words2 = `${wm(p, 'h1')}<p data-one="${p.k}">${p.one}</p><div class="ac${p.trial ? ' tr' : ''}">${main}${p.trial ? '<a class="pill" href="#try">Try it free</a>' : ''}<span class="pz">${p.price}<small>${p.per.replace(/^(a month|one payment).*/, '$1')}</small></span><button class="shr" type="button" aria-label="Share ${p.title}" data-t="${p.title}">${IC.share}</button></div>`
    const more = c.ks.filter((k) => k !== p.k).concat(all.filter((k) => !c.ks.includes(k))).slice(0, 6)
    return `<div class="mini2" aria-hidden="true" inert>${icon(p.k)}${wm(p)}${main}</div>
${p.k === 'film' ? beam(p, words2) : ''}<div class="pp">${p.k === 'film' ? '' : `<div class="ban">${photo(p, 1)}</div>
<header class="phd">${icon(p.k, 'xl').replace(' loading="lazy"', '')}<div>${words2}</div></header>`}${badge}
<dl class="facts">${facts.map(([a, b, d]) => `<div><dt>${a}</dt><dd><b>${b}</b><span>${d}</span></dd></div>`).join('')}</dl>
<section class="sh pv"><div class="hd"><h2>Preview</h2></div><img src="/img/${tr ? `t/${p.k}-panel` : `p/u-${p.img}`}.webp?v=${V}" alt="${tr ? tr.panel : `${p.title} on the screen`}" width="1600" height="${p.img === 'mail' && !tr ? 782 : 1000}"></section>
${tr ? tourHtml(p, tr, V) : how(p)}
<section class="sh ab"><div class="hd"><h2>${x.what}</h2></div>${x.about ? `<p class="lo">${x.about}</p>` : ''}<ul class="u">${p.u.map(([a, b]) => `<li><b>${a}</b>${b}</li>`).join('')}</ul>${p.more ? `<p class="mo"><a href="${p.more}">Everything it does</a></p>` : ''}</section>
${p.get ? `<section class="sh" id="get"><div class="hd"><h2>Download</h2></div><ul class="dl">${p.get.map(([a, h]) => `<li>${a}<a class="cap" data-act="${p.k}" href="${h}" aria-label="Download for ${a}">Get</a></li>`).join('')}</ul></section>` : ''}
${pl}${!pl && !p.act && p.say ? `<p class="say2">${p.say}</p>` : ''}
${own ? `<div class="own">${withIcons(p.k, own)}</div>` : ''}
${shelf('Questions', `<div class="qa">${x.faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>`)}
${shelf('Information', `<dl class="inf">${[['Seller', 'MAD LIONS LTD'], ['Kind', `<a href="/${c.slug}/">${c.name}</a>`], ['Category', TOPICS.filter((t) => t.ks.includes(p.k)).map((t) => `<a href="/category/${t.slug}/">${t.name}</a>`).join(', ')], ['Works on', x.os], ["Price", p.price + (/^a month/.test(p.per) ? " " : ", ") + p.per], ...(paid(p) ? [['Refunds', '<a href="/refunds/">14 days, no questions asked</a>']] : []), ['Support', '<a href="/support/">support@roarstars.com</a>'], ...(legal ? [['Legal', `<a href="${legal}">Privacy and terms</a>`]] : [])].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`)}
${gs.length ? guideShelf(gs) : ''}
${shelf('You might also like', rows(more, 'cols six'))}</div>` }

  // the frame: the menu both themes share (Alex, 29 Dec 2026: "leave the menu as it is and add to it what is needed"), with Today,
  // Guides and Search added and its groups opening this theme's own pages; tabs under the thumb on a phone
  const own = { '/#apps': '/apps/', '/#service': '/online/', '/#plugins': '/plugins/', '/#beta': '/beta/' }
  const menu = [['/', 'Home'], ...MENU.map(([h, ...r]) => [own[h] || h, ...r])]; menu.splice(menu.findIndex((m) => m[0] === '/support/'), 0, ['/guides/', 'Guides'])
  const find = `<a class="fi" href="/search/" aria-label="Search">${IC.search}</a>`
  const NAV = [['/', 'Home', 'home'], ...cats.map((c) => [`/${c.slug}/`, c.name, c.ic, c.tab])]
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
  const extra = Object.fromEntries([...TOPICS.map((t) => [`/category/${t.slug}/`, [`${t.name} · RoarStars`, t.say, topicPage(t), '/']]), ...cats.map((c) => [`/${c.slug}/`, [c.slug === 'plugins' ? 'DaVinci Resolve Plugins for Mac: Film Look, Zoom, Sync' : `${c.name} · RoarStars`, c.slug === 'plugins' ? 'Plugins for DaVinci Resolve Studio on Mac, made by a film production house: film look, crash zooms, multicam sync, beat cuts and LED wall masks.' : c.say, catPage(c), '/#' + ({ online: 'service' }[c.slug] || c.slug)]]), ['/beta/', ['Beta · RoarStars', 'Free to try while we finish them.', betaPage(), '/#beta']], ['/search/', ['Search · RoarStars', 'Find an app, a plugin or a guide.', searchPage(), '/']]])
  return { view, extra }
}
