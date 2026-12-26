// roarstars.com, built from here: `node _src/build.mjs` in the root of this branch, then commit, push and give the
// new commit to the Cloudflare Worker `roarstars` (const BASE). Never edit the .html files outside _src by hand.
// PRODUCTS is what the store sells or hands out, BETA what is still in the Lab, pages/ the texts.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
const SRC = dirname(fileURLToPath(import.meta.url)), ROOT = join(SRC, '..'), URL_ = 'https://roarstars.com'
const V = 17 // raise it when site.css or site.js changes
const page = (n) => readFileSync(join(SRC, 'pages', n + '.html'), 'utf8')
const out = (p, s) => { mkdirSync(dirname(join(ROOT, p)), { recursive: true }); writeFileSync(join(ROOT, p), s) }

const MAIL = 'https://github.com/alexisdigipro-hub/roarmail/releases/latest/download/RoarMail-', PLAY = 'https://github.com/alexisdigipro-hub/roarplay/releases/latest/download/RoarPlay-'
// price: what the big figure says; per: the small line under it; offer: the badge in the collection on top
const PRODUCTS = {
  pro: { slug: 'roartransfer-pro', pre: 'ROAR', name: 'TRANSFER PRO', img: 'transfer', one: 'Big files and Studio, under your brand.', where: 'Online service, in the browser', price: '€18', per: 'a month, or €180 a year', offer: '2 months free by the year',
    act: ['Reserve your spot', 'https://roartransfer.com/pricing/'], cat: 'WebApplication',
    say: 'Not open yet. Leave your email on roartransfer.com and you hear from us when it opens. Nothing is charged until then. VAT is added at checkout where it applies.',
    u: [['Up to 50 GB a transfer', 'Links for up to 30 days, and no daily limit.'], ['Your brand', 'Your logo and backgrounds on the download page.'], ['Studio inside', 'Versions, notes on the exact second and approvals.']] },
  edit: { slug: 'roarfx-editing', pre: 'ROARFX ', name: 'EDITING', one: 'Your whole edit in one panel.', where: 'For DaVinci Resolve Studio on Mac', price: '€18', per: 'a month, cancel any time', offer: 'By the month',
    act: ['Subscribe'], buy: 'Subscribe for €18 a month', cat: 'MultimediaApplication', amount: '18',
    say: 'VAT is added at checkout where it applies. 14 days refund, no questions asked.',
    u: [['Set up and sync', 'A new job the same way every time, takes on the master audio.'], ['One graded shot per setup', 'The rest of the shots follow.'], ['Every delivery', 'Queued with the right settings.']] },
  mask: { slug: 'roarmask', pre: 'ROAR', name: 'MASK', one: 'LED masks, filled with video in Resolve.', where: 'For the browser and DaVinci Resolve', price: '€202', per: 'one payment, no subscription', offer: 'Coming soon',
    act: null, cat: 'MultimediaApplication', say: 'Not on sale yet. VAT is added at checkout where it applies.',
    u: [['To the pixel', 'Draw the LED screen in your browser.'], ['Filled with video', 'Every mask takes its own clip in Resolve.'], ['Mac and Windows', 'A script inside the Edit page.']] },
  mail: { slug: 'roarmail', pre: 'ROAR', name: 'MAIL', one: 'Every mailbox, one private inbox.', where: 'Mac and Windows', price: 'Free', per: 'no payment', act: ['Download', '/products/roarmail/#get'], cat: 'CommunicationApplication',
    get: [['Mac, Apple silicon', MAIL + 'Mac-arm64.dmg'], ['Mac, Intel', MAIL + 'Mac-x64.dmg'], ['Windows', MAIL + 'Windows-Setup.exe']], more: 'https://themadlions.com/lab/roarmail/',
    u: [['All your mail, one inbox', 'Gmail, Outlook, iCloud or your own domain, side by side.'], ['Private by design', 'Tracking pixels blocked, links checked, passwords in your computer’s keychain.'], ['One Roar account', 'Your setup follows you between computers, never your mail.']] },
  me: { slug: 'roarme', pre: 'ROAR', name: 'ME', one: 'The messenger for crews.', where: 'Web, Mac and Windows', price: 'Free', per: 'no payment', act: ['Get RoarMe', 'https://roarme.app/'], cat: 'CommunicationApplication',
    u: [['No phone number', 'Just your @username.'], ['PROjects', 'Three chats a project, with tasks, locations and files beside them.'], ['On every screen', 'One account on Mac, Windows and any browser.']] },
  play: { slug: 'roarplay', pre: 'ROAR', name: 'PLAY', one: 'Plays every video and sound file.', where: 'Mac and Windows', price: 'Free', per: 'no payment', act: ['Download', '/products/roarplay/#get'], cat: 'MultimediaApplication',
    get: [['Mac, Apple silicon', PLAY + 'Mac-arm64.dmg'], ['Mac, Intel', PLAY + 'Mac-x64.dmg'], ['Windows', PLAY + 'Windows-Setup.exe']], more: 'https://themadlions.com/lab/roarplay/',
    u: [['Plays everything', 'ProRes, DNxHR, MXF, MKV, WAV, FLAC and the rest. On a Mac, Blackmagic RAW and RED too.'], ['The edit suite’s keys', 'The file’s own timecode, J K L, frame by frame, in and out, loop.'], ['The frame as a PNG', 'Full size, from the original, named by its timecode.']] },
  transfer: { slug: 'roartransfer', pre: 'ROAR', name: 'TRANSFER', one: 'Big files, one short link.', where: 'Online service, in the browser', price: 'Free', per: 'up to 5 GB a transfer', act: ['Send files', 'https://roartransfer.com/'], cat: 'WebApplication', more: 'https://roartransfer.com/about/',
    u: [['5 GB, as it is', 'Original quality, real names, many files in one link.'], ['Picks up where it stopped', 'If the connection drops, it carries on.'], ['Gone by itself', 'After 1 or 3 days the files are erased.']] },
  ref: { slug: 'roarref', pre: 'ROAR', name: 'REF', one: 'Character sheets for AI.', where: 'In the browser', price: 'Free', per: 'for up to 10 characters', act: ['Open RoarRef', 'https://themadlions.com/roarref/'], cat: 'DesignApplication', more: 'https://themadlions.com/lab/roarref/',
    u: [['Every side, one sheet', 'Front, side, back, face and expressions, in nine layouts.'], ['A photo editor inside', 'Light, colour, curves and retouch that keeps the skin.'], ['Your characters in order', 'Folders, search and Recently deleted.']] },
  zoom: { slug: 'roarfx-zoom', pre: 'ROARFX ', name: 'ZOOM', one: 'The zoom of an old camera, on any shot.', where: 'For DaVinci Resolve Studio on Mac', price: '€18', per: 'one payment, no subscription', act: null, say: 'Not on sale yet. VAT is added at checkout where it applies.', cat: 'MultimediaApplication',
    u: [['Thirteen cameras of the past', 'From a 70s crash zoom to a news push.'], ['Drawn on the picture', 'Drag the start and end frames in the viewer.'], ['Real motion', 'Hunt, shake and motion blur that follow the zoom.']] },
  lens: { slug: 'roarlens', pre: 'ROAR', name: 'LENS', one: 'Old lenses and film looks, on any shot.', where: 'For DaVinci Resolve Studio on Mac', price: '€18', per: 'one payment, no subscription', act: null, say: 'Not on sale yet. VAT is added at checkout where it applies.', cat: 'MultimediaApplication',
    u: [['Fourteen lenses', 'Soviet swirl, 70s glow, gold anamorphic and more.'], ['Eleven film looks', 'Cinema print, night negative, 16mm, black and white.'], ['Twelve recipes', 'Lens, look, grain and glow together, in one pick.']] },
}
// What stands in each group, on the first page and in the menu.
const APPS = ['mail', 'me', 'play', 'ref'], ONLINE = ['transfer', 'pro'], PLUGINS = ['zoom', 'lens', 'edit', 'mask']
const LAB = 'https://themadlions.com/lab/'
const BETA = [
  ['Write and plan', [['writer', 'WRITER', 'Screenwriting, from page to shoot.', LAB + 'roarwriter/'], ['list', 'LIST', 'The shot list, frame by frame.', LAB + 'roarlist/'], ['ordino', 'DINO APP', 'The call sheet, in one link.', LAB + 'roardino/'], ['3d', '3D', 'Camera previz for AI video.', LAB + '#roar3d']]],
  ['Make and organise', [['loop', 'LOOP', 'A picture in, a seamless loop out.', LAB + 'roarloop/'], ['morph', 'MORPH', 'Every format, a smaller file.', LAB + 'roarmorph/'], ['kit', 'KIT', 'Eighteen tools for computer and shoot.', LAB + 'roarkit/'], ['photos', 'PHOTOS', 'Your photo library, offline.', LAB + '#roarphotos']]],
]
for (const [k, p] of Object.entries(PRODUCTS)) { p.k = k; p.img ||= k; p.href = `/products/${p.slug}/`; p.title = (p.pre === 'ROAR' ? 'Roar' : 'RoarFx ') + p.name.split(' ').map((w) => w[0] + w.slice(1).toLowerCase()).join(' ') }

const STAR = '<svg class="star" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8l2.9 6.6 7.2.7-5.4 4.8 1.6 7.1L12 17.3 5.7 21l1.6-7.1L1.9 9.1l7.2-.7z"/></svg>'
const wm = (p, t = 'div') => `<${t} class="w"><i>${p.pre}</i>${p.name}</${t}>`
const link = (href, word, cls = '') => `<a class="pill ${cls}" href="${href}"${/\.pkg$/.test(href) ? ' download' : ''}>${word}</a>`
const act = (p) => p.act ? link(p.k === 'edit' ? p.href : p.act[1], p.act[0], 'g') : '<span class="pill off">Coming soon</span>'
const card = (p, top) => `<article class="pc${top ? ' big' : ''}${top && p.k === 'edit' ? ' top' : ''}">${top ? `<span class="of">${p.offer}</span>` : ''}<a class="sh" href="${p.href}" aria-label="${p.title}"><img src="/img/p/p-${p.img}.webp" alt="" width="1280" height="640"><img src="/img/p/u-${p.img}.webp" alt="${p.title} on the screen" width="1600" height="1000"></a><div class="bd">${wm(p, 'h3')}<p>${p.one}</p><span class="pr">${p.price}<small>${p.per}</small></span>${act(p)}<small class="on">${p.where}</small></div></article>`

// The menu: three each side of the mark, made from PRODUCTS and BETA, so a new product shows in it by itself.
const sm = (href, pre, name, say) => `<a href="${href}"><span class="w"><i>${pre}</i>${name}</span>${say ? `<small>${say}</small>` : ''}</a>`
const inMenu = (ks) => ks.map((k) => PRODUCTS[k]).map((p) => sm(p.href, p.pre, p.name, p.act ? p.price + (p.k === 'pro' ? ' a month' : '') : p.price === 'Soon' ? 'Coming soon' : p.price + ', coming soon'))
const NAV = [
  ['/#apps', 'Apps', inMenu(APPS)], ['/#service', 'Online', inMenu(ONLINE)], ['/#plugins', 'Plugins', inMenu(PLUGINS)],
  ['/#beta', 'Beta', BETA.flatMap(([, xs]) => xs.map(([, n, , h]) => sm(h, 'ROAR', n)))], ['/pricing/', 'Pricing'], ['/support/', 'Support'],
]
const nl = ([h, t, xs]) => `<div class="mi"><a href="${h}">${t}</a>${xs ? `<div class="dd${xs.length > 4 ? ' two' : ''}"><div>${xs.join('')}</div></div>` : ''}</div>`
const LOGO = `<a class="logo" href="/" aria-label="RoarStars home">${STAR}<span class="w"><i>ROAR</i>STARS</span></a>`
const X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>', BURGER = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h16M4 16h16"/></svg>'
const bar = (home) => `<header class="bar${home ? ' c' : ''}"><nav aria-label="Store">${NAV.slice(0, 3).map(nl).join('')}</nav>${home ? '' : LOGO}<nav aria-label="More">${NAV.slice(3).map(nl).join('')}</nav><button class="mb" type="button" aria-label="Menu" aria-controls="menu" aria-expanded="false">${BURGER}</button></header>
<dialog class="mp" id="menu" aria-label="Menu"><div class="mt">${LOGO}<button class="mb" type="button" aria-label="Close the menu">${X}</button></div>${NAV.map(([h, t, xs]) => xs ? `<section><a class="mh" href="${h}">${t}</a><div class="ml">${xs.join('')}</div></section>` : '').join('')}<div class="acts">${NAV.filter((n) => !n[2]).map(([h, t]) => link(h, t)).join('')}</div></dialog>`
const FOOT = `<footer><nav aria-label="Legal"><a href="/pricing/">Pricing</a><a href="/support/">Support</a><a href="/terms/">Terms</a><a href="/refunds/">Refunds</a><a href="/privacy/">Privacy</a></nav><div>RoarStars is a store of MAD LIONS LTD (МАД ЛАЙЪНС ЕООД), 22 Vasil Mechkuevski Street, 2700 Blagoevgrad, Bulgaria</div><div>EIK 203955731, VAT BG203955731, <a href="mailto:support@roarstars.com">support@roarstars.com</a></div><div>Orders are processed by Paddle.com, our reseller and Merchant of Record.</div><div>© 2026 MAD LIONS LTD</div></footer>`
const TRUST = `<section class="trust"><div class="tr"><div><b>Secure checkout</b>Payments by Paddle</div><div><b>14-day refund</b>The full amount back</div><div><b>Two Macs</b>One licence for both</div><div><b>Real support</b>Answered by the makers</div></div><p class="note">Prices are in euro. VAT or sales tax is added at checkout where it applies. Orders are processed by Paddle.com, our reseller and Merchant of Record.</p></section>`
const doc = (path, title, desc, body, { home, ld, noindex } = {}) => out(path === '/404.html' ? '404.html' : path.slice(1) + 'index.html', `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<!-- Built by _src/build.mjs. Edit that, not this file. -->
<title>${title}</title>
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${URL_}${path}">`}
<meta name="description" content="${desc}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:site_name" content="RoarStars">
<meta property="og:image" content="${URL_}/img/og.jpg">
<meta name="theme-color" content="#0f0f0f">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/jost-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/site.css?v=${V}">
${ld ? `<script type="application/ld+json">${JSON.stringify(ld)}</script>\n` : ''}</head>
<body>
${bar(home)}
<main>
${body}
</main>
${FOOT}
<script src="/assets/site.js?v=${V}" defer></script>
</body>
</html>
`)

const P = PRODUCTS, pick = (ks, top) => ks.map((k) => card(P[k], top)).join('\n')
doc('/', 'RoarStars, tools for people who make films', 'Apps for the crew, plugins for DaVinci Resolve and an online service for big files, made by people who shoot and cut films. RoarFx Editing, RoarTransfer, RoarMail, RoarMe, RoarPlay, RoarRef and more.', `
<div class="hero home"><img src="/img/p/h-lion2.webp" alt="A lion in profile, black and white, under a crown of melting gold" width="2400" height="1343" fetchpriority="high"><h1 class="w">${STAR}<span><i>ROAR</i>STARS</span></h1><p>Apps, plugins and services for people who make films.</p></div>
<section class="s1"><div class="gr g3 row1">
${pick(['pro', 'edit', 'mask'], 1)}
</div>
<div class="gr g2 ofs"><a class="ob gd" href="${P.pro.href}"><b>€180</b><span>A whole year of RoarTransfer Pro.<br>Two months are on us.</span></a><a class="ob wt" href="#apps"><b>€0</b><span>Five more tools for your films.<br>All of them free.</span></a></div></section>
<section id="apps"><h2><b>Apps</b></h2><p>For the crew and for the desk.</p><div class="gr g4 mini">
${pick(APPS)}
</div></section>
<section id="service"><h2><b>Online service</b></h2><p>Nothing to install. Your files travel from the browser.</p><div class="gr g2 mini duo2">
${pick(ONLINE)}
</div></section>
<section id="plugins"><h2><b>Plugins</b></h2><p>Inside DaVinci Resolve.</p><div class="gr g4 mini">
${pick(PLUGINS)}
</div></section>
<section id="beta"><h2><b>Beta</b></h2><p>Free to try while we finish them.</p>
${BETA.map(([g, xs]) => `<h3 class="s">${g}</h3><div class="gr g4 gg">${xs.map(([k, n, d, h]) => `<a class="b" href="${h}"><span class="im"><img src="/img/p/p-${k}.webp" alt="" loading="lazy" decoding="async"></span><span class="w"><i>ROAR</i>${n}</span><span class="d">${d}</span></a>`).join('')}</div>`).join('\n')}
</section>
${TRUST}`, { home: 1, ld: { '@context': 'https://schema.org', '@type': 'WebSite', name: 'RoarStars', url: URL_ + '/', publisher: { '@type': 'Organization', name: 'MAD LIONS LTD' } } })

for (const p of Object.values(PRODUCTS)) {
  const own = ['edit', 'zoom', 'mask', 'lens'].includes(p.k) ? page('product-' + p.k) : ''
  const buy = (end) => p.k === 'edit' ? `<button class="pill g" type="button" data-buy="roarfx-editing">${p.buy}</button>` : p.get ? (end ? '' : link('#get', 'Download', 'g')) : act(p)
  const others = Object.keys(PRODUCTS).filter((k) => k !== p.k && ['pro', 'edit', 'mail', 'me'].includes(k)).slice(0, 3)
  doc(p.href, `${p.title}, on RoarStars`, `${p.title}: ${p.one} ${p.where}. ${p.price === 'Soon' ? 'Coming soon' : p.price + ', ' + p.per + (p.act ? '' : '. Coming soon')}.`, `
<div class="hero prod"><img src="/img/p/p-${p.img}.webp" alt="" width="1280" height="640" fetchpriority="high">${wm(p, 'h1')}<p>${p.one}</p><span class="pr">${p.price}<small>${p.per}</small></span><div class="acts">${buy()}${own ? link('#features', 'All features') : ''}</div><p class="msg" aria-live="polite"></p>${p.say ? `<p class="say">${p.say}</p>` : ''}</div>
<div class="body"><div class="win"><img src="/img/p/u-${p.img}.webp" alt="${p.title} on the screen" width="1600" height="${p.img === 'mail' ? 782 : 1000}"></div>
<div class="u3">${p.u.map(([a, b]) => `<div><b>${a}</b>${b}</div>`).join('')}</div>
<p class="wh">${p.where}</p>
${p.get ? `<section class="get" id="get"><h2><b>Download</b></h2><div class="acts">${p.get.map(([a, h]) => link(h, a, 'g')).join('')}</div></section>` : ''}${p.more ? `<div class="acts">${link(p.more, 'Everything it does')}</div>` : ''}
${own}${own ? `<div class="end">${wm(p, 'h2')}<span class="pr">${p.price}<small>${p.per}</small></span><div class="acts">${buy(1)}</div><p class="msg" aria-live="polite"></p></div>` : ''}</div>
<section class="more"><h2>More on <b>RoarStars</b></h2><div class="gr g3 mini">
${pick(others)}
</div><div class="acts">${link('/', 'All products')}</div></section>`, { ld: { '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: p.title, description: p.one, applicationCategory: p.cat, operatingSystem: p.where, url: URL_ + p.href, ...(p.price === 'Free' || p.amount ? { offers: { '@type': 'Offer', price: p.amount || '0', priceCurrency: 'EUR', ...(p.amount ? { priceSpecification: { '@type': 'UnitPriceSpecification', price: p.amount, priceCurrency: 'EUR', unitText: 'MONTH' } } : {}) } } : {}) } })
}

for (const n of ['pricing', 'privacy', 'support', 'terms', 'refunds', 'thanks', '404']) {
  const t = page(n), title = t.match(/<!--title (.*?)-->/)[1], desc = t.match(/<!--desc (.*?)-->/)[1]
  doc(n === '404' ? '/404.html' : `/${n}/`, title, desc, `<div class="text">${t.replace(/<!--(title|desc) .*?-->\n/g, '')}</div>`, { noindex: n === '404' || n === 'thanks' })
}
const all = ['/', '/pricing/', '/support/', '/terms/', '/refunds/', '/privacy/', ...Object.values(PRODUCTS).map((p) => p.href)]
out('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${all.map((u) => `<url><loc>${URL_}${u}</loc></url>`).join('')}</urlset>\n`)
console.log('built', all.length + 2, 'pages')
