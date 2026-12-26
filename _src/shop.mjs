// The shop on /pricing/: everything we sell or give away, grouped by what a visitor can do today.
// What a product is, its pictures and links come from PRODUCTS in build.mjs; here are the plans to choose from, what each includes and the price of what comes next.
// A plan: the word on the switch, the amount, the line under it, the good news of it, and data-buy (assets/site.js) where Paddle opens here.
const VAT = 'plus VAT where it applies'
export const SHOP = {
  pro: { id: 'roartransfer-pro', btn: 'Get RoarTransfer Pro', fine: 'You finish the order on roartransfer.com.',
    plans: [['Month', '€25', `a month, ${VAT}`, 'Cancel any time'], ['Year', '€250', `a year, ${VAT}`, '2 months free, you keep €50']],
    has: ['Studio: versions, notes and approvals', '500 GB of private, encrypted cloud', 'Transfers up to 200 GB', 'Links for up to 3 months with a yearly plan', 'Your logo and backgrounds'] },
  edit: { id: 'editpanel', btn: 'Get EditPanel', fine: 'You pay here, through Paddle.',
    plans: [['Month', '€15', `a month, ${VAT}`, 'Cancel any time', 'editpanel-month'], ['Year', '€150', `a year, ${VAT}`, '2 months free, you keep €30', 'editpanel-year'], ['Lifetime', '€399', `once, ${VAT}`, 'One payment, no renewals', 'editpanel-lifetime']],
    has: ['Panel for DaVinci Resolve Studio', 'Made for the Mac', 'One user, up to 2 Macs', 'Sync to the master audio', 'Deliveries queued with the right settings'] },
  mepro: { of: 'me', id: 'roarme-pro', name: 'ME PRO', title: 'RoarMe Pro', one: 'Bigger files and more room.', btn: 'Get RoarMe Pro', href: 'https://roarme.app/app/#pro', fine: 'You finish the order in RoarMe.',
    plans: [['Month', '€4.99', 'a month, VAT included', 'Cancel any time'], ['Year', '€39.99', 'a year, VAT included', 'You keep €19.89 over the year']],
    has: ['Files up to 2 GB in a chat', '50 GB of space for big files', 'RoarTransfer links up to 20 GB', '10 accounts on a device', 'A gold paw by your name'] },
  zoom: { id: 'roarfx-zoom', price: ['€29', `one payment, ${VAT}`] },
  mask: { id: 'roarfx-mask', price: ['€15', `a month, €150 a year or €399 lifetime, ${VAT}`] },
  lens: { id: 'roarfx-lens', price: ['€29', `one payment, ${VAT}`] },
}
export function shop(P, V, kind = 'a') {
  const S = Object.fromEntries(Object.entries(SHOP).map(([k, s]) => { const p = P[s.of || k]; return [k, { ...p, ...s, k, page: p.href, go: s.href || (p.act && p.act[1]) }] }))
  const wm = (p, t = 'h3') => `<${t} class="w"><i>${p.pre}</i>${p.name}</${t}>`
  const photo = (p, lazy = 1) => `<img class="ph" src="/img/p/p-${p.img}.webp?v=${V}" alt=""${lazy ? ' loading="lazy"' : ''}>`
  const ui = (p, lazy = 1) => `<img class="ui" src="/img/p/u-${p.img}.webp${p.img === 'me' ? '?v=2' : ''}" alt="${p.title} on the screen"${lazy ? ' loading="lazy"' : ''}>`
  const seg = (p) => `<fieldset class="pick"><legend>Plan for ${p.title}</legend>${p.plans.map(([w, a, per, good, buy], i) => `<label><input type="radio" name="plan-${p.id}" value="${w.toLowerCase()}" data-a="${a}" data-per="${per}" data-good="${good}"${buy ? ` data-plan="${buy}"` : ''}${i ? '' : ' checked'}><span>${w}</span></label>`).join('')}</fieldset>`
  const cost = (p) => `<p class="cost" aria-live="polite"><b>${p.plans[0][1]}</b><span>${p.plans[0][2]}</span></p>`
  const good = (p) => `<p class="good">${p.plans[0][3]}</p>`
  const btn = (p) => p.plans[0][4] ? `<button class="pill g" type="button" data-buy="${p.plans[0][4]}" data-app="roarfx-editing">${p.btn}</button>` : `<a class="pill g" href="${p.go}">${p.btn}</a>`
  const has = (p) => `<ul class="has">${p.has.map((x) => `<li>${x}</li>`).join('')}</ul>`
  const free = (k) => { const p = P[k]; return { ...p, small: k === 'ref' ? 'for up to 10 characters' : k === 'me' ? 'Pro only if you want it' : 'no payment, no trial' } }
  const now = ['pro', 'edit', 'mepro'].map((k) => S[k]), soon = ['zoom', 'mask', 'lens'].map((k) => S[k]), gifts = ['mail', 'me', 'play', 'ref'].map(free)
  const head = (say, links) => `<div class="shop-top"><h1>The <b>shop</b></h1><p>${say}</p><nav class="aisles" aria-label="In the shop">${links.map(([h, t, n]) => `<a href="#${h}">${t} <b>${n}</b></a>`).join('')}</nav></div>`
  const sec = (id, h, say, body) => `<section class="shelf" id="${id}"><h2>${h}</h2><p>${say}</p>${body}</section>`
  if (kind === 'a') return `<div class="shop sa">${head('Every price in one place. Pick your plan on the card.', [['today', 'Buy today', now.length], ['soon', 'Coming soon', soon.length], ['free', 'Free', gifts.length]])}
<section class="shelf first" id="today"><h2 class="vh">Buy today</h2><div class="gr g3 now">${now.map((p) => `<article class="it" id="${p.id}"><a class="pic" href="${p.page}" aria-label="More on ${p.title}">${photo(p, 0)}${ui(p, 0)}</a>${wm(p)}<p class="does">${p.one}</p>${seg(p)}${cost(p)}${good(p)}${btn(p)}<p class="fine">${p.fine}</p>${has(p)}</article>`).join('')}</div><p class="msg" aria-live="polite"></p></section>
${sec('soon', 'Coming <b>soon</b>', 'The next RoarFx plugins for DaVinci Resolve, with the price they will open at.', `<div class="gr g3 next">${soon.map((p) => `<article class="it" id="${p.id}"><a class="pic" href="${p.page}" aria-label="More on ${p.title}">${photo(p)}${ui(p)}</a>${wm(p)}<p class="does">${p.one}</p><p class="cost"><b>${p.price[0]}</b><span>${p.price[1]}</span></p><a class="pill" href="${p.page}">See what it does</a><p class="fine">${p.where}</p></article>`).join('')}</div>`)}
${sec('free', 'Yours for <b>€0</b>', 'Four apps for the crew and for the desk.', `<div class="gr g4 gifts">${gifts.map((p) => `<article class="it"><a class="pic" href="${p.href}" aria-label="More on ${p.title}">${photo(p)}</a>${wm(p)}<p class="does">${p.one}</p><p class="cost"><b>Free</b><span>${p.small}</span></p><a class="pill g" href="${p.act[1]}">${p.act[0]}</a><p class="fine">${p.where}</p></article>`).join('')}</div>`)}</div>`
  const strip = (p, mid, act, tag = '') => `<article class="st" id="${p.id || p.slug}">${photo(p)}<a class="scr" href="${p.page || p.href}" aria-label="More on ${p.title}">${ui(p)}</a><div class="nm">${wm(p)}<p class="does">${p.one}</p></div><div class="mid">${mid}</div><div class="go">${act}</div></article>`
  const sell = (p) => strip(p, seg(p) + cost(p), btn(p) + good(p)), wait = (p) => strip(p, `<p class="cost"><b>${p.price[0]}</b><span>${p.price[1]}</span></p>`, '<span class="pill off">Coming soon</span>'), gift = (p) => strip(p, `<p class="cost"><b>Free</b><span>${p.small}</span></p>`, `<a class="pill g" href="${p.act[1]}">${p.act[0]}</a>`)
  return `<div class="shop sb">${head('One line for each product, one button on each line.', [['roarfx', 'RoarFx plugins', 4], ['online', 'Online', 2], ['apps', 'Apps', 4]])}
${sec('roarfx', '<b>RoarFx</b> plugins', 'For DaVinci Resolve Studio.', sell(S.edit) + soon.map(wait).join(''))}
${sec('online', '<b>Online</b>', 'Subscriptions you open in the browser.', sell(S.pro) + sell(S.mepro))}
${sec('apps', 'Free <b>apps</b>', 'No payment, no trial.', gifts.map(gift).join(''))}<p class="msg" aria-live="polite"></p></div>`
}
