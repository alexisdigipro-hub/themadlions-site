// The Mad Lions family on every site (Alex, 26 Dec 2026: "The Mad Lions as one big hub of the many things we have"):
// the line at the very top, the four doors of the home page and the list above each footer.
// site-seo.mjs writes them into index.html, el/, aibsent/ and lab/ (markers seo:fam, seo:doors, seo:famfoot).
// roarstars.com has its own copy of this file and of family.css (branch roarstars: _src/family.mjs, assets/family.css): change both.
export const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8l2.9 6.6 7.2.7-5.4 4.8 1.6 7.1L12 17.3 5.7 21l1.6-7.1L1.9 9.1l7.2-.7z"/></svg>'
const both = (tag, l, en, el, cls = '') => `<${tag}${cls ? ` class="${cls}"` : ''} data-en="${en}" data-el="${el}">${l === 'el' ? el : en}</${tag}>`
const out = ' target="_blank" rel="noopener"'
const RS = 'https://roarstars.com/', BV = (l) => `https://boulevart.gr/${l === 'el' ? 'el/' : ''}`

// cur: the site we are on; p: the way up to themadlions.com's root; home: its first page in this language
const addr = (p, home, l) => ({ home, aibsent: `${p}aibsent/`, lab: `${p}lab/`, roarstars: RS, boulevart: BV(l) })
const away = (k, cur) => (k === 'boulevart' || (k === 'roarstars' && cur !== 'roarstars') ? out : '')

// The Mad Lions' own logo in the middle, two names on each side, thin and bold in one word (Alex, 27 Dec);
// letters only in the line, no icons (Alex, 26 Dec); the star stays on the doors and in the list, the Lab has no icon anywhere
export function top(cur, p, home, l = 'en') {
  const a = addr(p, home, l)
  const N = [['aibsent', '<b class="asis">AiBSENT</b>'], ['lab', '<span>The<b>Lab</b></span>'], ['home', '<i></i>'], ['roarstars', '<span>Roar<b>Stars</b></span>'], ['boulevart', '<span>Boulev<b>art</b></span>']]
  return `<nav class="fam" aria-label="The Mad Lions family">${N.map(([k, t]) => `<a href="${k === 'roarstars' && cur === k ? '/' : a[k]}" class="f-${k}${k === cur ? ` on${k === 'roarstars' ? ' gold' : ''}" aria-current="true` : ''}"${k === 'home' ? ' aria-label="The Mad Lions"' : ''}${away(k, cur)}>${t}</a>`).join('')}</nav>`
}

export function doors(p, home, l = 'en') {
  const a = addr(p, home, l)
  const D = [
    ['aibsent', `${p}family/aibsent.webp?v=2`, '50% 50%', ['Post and AI studio', 'Στούντιο post και AI'], '<b>AiBSENT</b>', ['Editing, color, CGI and films made with AI.', 'Μοντάζ, χρώμα, CGI και ταινίες με AI.'], ['See the studio', 'Δες το στούντιο']],
    ['lab', `${p}family/lab.webp?v=2`, '50% 50%', ['Our own software', 'Δικό μας software'], `<span>THE<b>LAB</b></span>`, ['The apps we build between films.', 'Οι εφαρμογές που φτιάχνουμε ανάμεσα στις ταινίες.'], ['Visit the Lab', 'Μπες στο Lab']],
    ['roarstars', `${p}roarstars.webp`, '30% 50%', ['Our e-shop', 'Το e-shop μας'], `${STAR}<span>ROAR<b>STARS</b></span>`, ['Apps, plugins and services for people who make films.', 'Εφαρμογές, plugins και υπηρεσίες για όσους κάνουν ταινίες.'], ['Visit the e-shop', 'Μπες στο e-shop']],
    ['boulevart', `${p}family/boulevart.webp?v=2`, '60% 50%', ['Our partner studio', 'Συνεργάτης μας'], '<span>BOULEV<b>ART</b></span>', ['Three stages for film, photo, podcasts and events.', 'Τρία πλατό για γυρίσματα, φωτογράφιση, podcast και events.'], ['See the stages', 'Δες τα πλατό']],
  ]
  return `<div class="door-grid">
      ${D.map(([k, img, pos, s, t, d, go]) => `<a class="door${k === 'roarstars' ? ' gold' : ''}" href="${a[k]}"${away(k)}><img src="${img}" alt="" style="object-position:${pos}" loading="lazy" decoding="async">${both('small', l, ...s)}<strong>${t}</strong>${both('span', l, ...d, 'd')}${both('em', l, ...go)}</a>`).join('\n      ')}
    </div>`
}

export function foot(cur, p, home, l = 'en') {
  const a = addr(p, home, l), P = `${RS}products/`
  const C = [
    ['home', 'The<b>Mad</b>Lions', ['Film production', 'Παραγωγή ταινιών'], [[`${home}#work`, 'Work', 'Δουλειά'], [`${home}music-video-production/`, 'Music videos', 'Βίντεο κλιπ'], [`${home}commercial-production/`, 'Commercials', 'Διαφημιστικά'], [`${home}corporate-video-production/`, 'Corporate films', 'Εταιρικές ταινίες'], [`${home}#contact`, 'Contact', 'Επαφή']]],
    ['aibsent', '<b class="asis">AiBSENT</b> Studios', ['Post, CGI and AI', 'Post, CGI και AI'], [[a.aibsent, 'The studio', 'Το studio'], [`${home}post-production/`, 'Editing, color and VFX', 'Μοντάζ, χρώμα και VFX'], [`${home}ai-film-production/`, 'Films made with AI', 'Ταινίες με AI']]],
    ['lab', `The<b>Lab</b>`, ['Apps in beta', 'Εφαρμογές σε beta'], [[`${a.lab}roarwriter/`, 'RoarWriter'], [`${a.lab}roarlist/`, 'RoarList'], [`${a.lab}roarkit/`, 'RoarKit'], [`${a.lab}roarloop/`, 'RoarLoop'], [a.lab, 'All of the Lab', 'Όλο το Lab']]],
    ['roarstars', `${STAR}Roar<b>Stars</b>`, ['Our e-shop', 'Το e-shop μας'], [[`${P}roarmail/`, 'RoarMail'], [`${P}roarme/`, 'RoarMe'], [`${P}roartransfer-pro/`, 'RoarTransfer Pro'], [`${P}editpanel/`, 'EditPanel'], [RS, 'Everything in the shop', 'Όλο το e-shop']]],
    ['boulevart', 'Boulev<b>art</b> Studios', ['Our partner studio', 'Συνεργάτης μας'], [[`${a.boulevart}#stages`, 'The three stages', 'Τα τρία πλατό'], [`${a.boulevart}booking`, 'Book a stage', 'Κράτηση πλατό']]],
  ]
  return `<aside class="famfoot" aria-label="Everything by The Mad Lions"><div>${C.map(([k, t, s, ls]) => `<div><h3><a href="${a[k]}"${away(k, cur)}>${t}</a></h3>${both('p', l, ...s)}<ul>${ls.map(([h, en, el = en]) => `<li><a href="${h}"${away(k, cur)}>${en === el ? en : both('span', l, en, el)}</a></li>`).join('')}</ul></div>`).join('')}</div></aside>`
}
