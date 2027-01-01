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
  mask: { id: 'roarfx-mask', btn: 'Get RoarFx Mask', fine: 'You finish the order on themadlions.com, on a computer.',
    plans: [['Month', '€15', `a month, ${VAT}`, 'Cancel any time'], ['Year', '€150', `a year, ${VAT}`, '2 months free, you keep €30'], ['Lifetime', '€399', `once, ${VAT}`, 'One payment, no renewals']],
    has: ['Mask maker in your browser', 'Panel for DaVinci Resolve Studio, on Mac', 'One user, up to 2 Macs', 'Exports as PNG, SVG and cabinet map', 'Your masks kept in your Roar Account'] },
  zoom: { id: 'roarfx-zoom', btn: 'Get RoarZoom', fine: 'You pay here, through Paddle.',
    plans: [['One payment', '€29', `once, ${VAT}`, 'No subscription, no renewals', 'roarfx-zoom-lifetime']],
    has: ['Plugin for DaVinci Resolve Studio', 'Made for the Mac', 'One user, up to 2 Macs', '38 zoom styles and 22 curves', 'Updates itself'] },
  film: { id: 'roarfilm', btn: 'Get RoarFilm', fine: 'You pay here, through Paddle.',
    plans: [['Month', '€35', `a month, ${VAT}`, 'Cancel any time', 'roarfilm-month'], ['Year', '€350', `a year, ${VAT}`, '2 months free, you keep €70', 'roarfilm-year'], ['Lifetime', '€800', `once, ${VAT}`, 'One payment, no renewals', 'roarfilm-lifetime']],
    has: ['Plugin for DaVinci Resolve Studio', 'Made for the Mac', 'One user, up to 2 Macs', '30 looks and 56 film stocks', 'Grain, halation, bloom and dust'] },
  lens: { id: 'roarfx-lens', price: ['Free', 'until 1 July 2027, then yours to keep'] },
}
export function shop(P, V) {
  const S = Object.fromEntries(Object.entries(SHOP).map(([k, s]) => { const p = P[s.of || k]; return [k, { ...p, ...s, k, page: p.href, go: s.href || (p.act && p.act[1]) }] }))
  const wm = (p, t = 'h3') => `<${t} class="w"><i>${p.pre}</i>${p.name}</${t}>`
  const photo = (p, lazy = 1) => `<img class="ph" src="/img/p/p-${p.img}.webp?v=${V}" alt=""${lazy ? ' loading="lazy"' : ''}>`
  const ui = (p, lazy = 1) => `<img class="ui" src="/img/p/u-${p.img}.webp?v=${V}" alt="${p.title} on the screen"${lazy ? ' loading="lazy"' : ''}>`
  const seg = (p) => p.plans.length < 2 ? `<p class="onep">${p.plans[0][0]}</p>` : `<fieldset class="pick"><legend>Plan for ${p.title}</legend>${p.plans.map(([w, a, per, good, buy], i) => `<label><input type="radio" name="plan-${p.id}" value="${w.toLowerCase()}" data-a="${a}" data-per="${per}" data-good="${good}"${buy ? ` data-plan="${buy}"` : ''}${i ? '' : ' checked'}><span>${w}</span></label>`).join('')}</fieldset>`
  const cost = (p) => `<p class="cost" aria-live="polite"><b>${p.plans[0][1]}</b><span>${p.plans[0][2]}</span></p>`
  const good = (p) => `<p class="good">${p.plans[0][3]}</p>`
  const btn = (p) => p.plans[0][4] ? `<button class="pill g" type="button" data-buy="${p.plans[0][4]}" data-app="${p.app || 'roarfx-editing'}" data-act="${p.of || p.k}">${p.btn}</button>` : `<a class="pill g" href="${p.go}" data-act="${p.k}">${p.btn}</a>`
  const has = (p) => `<ul class="has">${p.has.map((x) => `<li>${x}</li>`).join('')}</ul>`
  const free = (k) => { const p = P[k]; return { ...p, small: k === 'ref' ? 'for up to 10 characters' : k === 'me' ? 'Pro only if you want it' : 'no payment, no trial' } }
  const now = ['pro', 'edit', 'mask', 'film', 'mepro', 'zoom'].map((k) => S[k]), soon = ['lens'].map((k) => S[k]), gifts = ['mail', 'me', 'play', 'ref', 'social', 'ordino', 'shake'].map(free)
  const head = (say, links) => `<div class="shop-top"><h1>The <b>shop</b></h1><p>${say}</p><nav class="aisles" aria-label="In the shop">${links.map(([h, t, n]) => `<a href="#${h}">${t} <b>${n}</b></a>`).join('')}</nav></div>`
  const sec = (id, h, say, body) => `<section class="shelf" id="${id}"><h2>${h}</h2><p>${say}</p>${body}</section>`
  return `<div class="shop">${head('Every price in one place. Pick your plan on the card.', [['today', 'Buy today', now.length], ['soon', 'Free until July', soon.length], ['free', 'Free', gifts.length]])}
<section class="shelf first" id="today"><h2 class="vh">Buy today</h2><div class="gr g3 now">${now.map((p) => `<article class="it" id="${p.id}" data-p="${p.k}"><a class="pic" href="${p.page}" aria-label="More on ${p.title}">${photo(p, 0)}${ui(p, 0)}</a>${wm(p)}<p class="does" data-one="${p.k}">${p.one}</p>${seg(p)}${cost(p)}${good(p)}${btn(p)}<p class="fine">${p.fine}</p>${has(p)}</article>`).join('')}</div><p class="msg" aria-live="polite"></p></section>
${sec('soon', 'Free <b>until July</b>', 'A RoarFx plugin for DaVinci Resolve, free for six months. Get it by 1 July 2027 and it stays free for you.', `<div class="gr g2 next${soon.length < 2 ? ' one' : ''}">${soon.map((p) => `<article class="it" id="${p.id}" data-p="${p.k}"><a class="pic" href="${p.page}" aria-label="More on ${p.title}">${photo(p)}${ui(p)}</a>${wm(p)}<p class="does" data-one="${p.k}">${p.one}</p><p class="cost"><b>${p.price[0]}</b><span>${p.price[1]}</span></p><a class="pill g" href="${p.act[1]}" data-act="${p.k}">${p.act[0]}</a><p class="fine">${p.where}</p></article>`).join('')}</div>`)}
${sec('free', 'Yours for <b>€0</b>', 'Apps for the crew and the desk, a place to show your work, and a plugin for DaVinci Resolve.', `<div class="gr g4 gifts six seven">${gifts.map((p) => `<article class="it" data-p="${p.k}"><a class="pic" href="${p.href}" aria-label="More on ${p.title}">${photo(p)}</a>${wm(p)}<p class="does" data-one="${p.k}">${p.one}</p><p class="cost"><b>Free</b><span>${p.small}</span></p><a class="pill g" href="${p.act[1]}" data-act="${p.k}">${p.act[0]}</a><p class="fine">${p.where}</p></article>`).join('')}</div>`)}</div>`
}
