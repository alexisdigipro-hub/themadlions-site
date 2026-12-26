// The Mad Lions family on every site (Alex, 26 Dec 2026: "The Mad Lions as one big hub of the many things we have"):
// the line at the very top, the four doors of the home page and the list above each footer.
// site-seo.mjs writes them into index.html, el/, aibsent/ and lab/ (markers seo:fam, seo:doors, seo:famfoot).
// roarstars.com has its own copy of this file and of family.css (branch roarstars: _src/family.mjs, assets/family.css): change both.
export const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8l2.9 6.6 7.2.7-5.4 4.8 1.6 7.1L12 17.3 5.7 21l1.6-7.1L1.9 9.1l7.2-.7z"/></svg>'
export const FLASK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.6 1.6h8.8v2.7h-1.3v4.2l6.9 10.2a2.4 2.4 0 0 1-2 3.7H4a2.4 2.4 0 0 1-2-3.7L8.9 8.5V4.3H7.6z"/></svg>'
const both = (tag, l, en, el, cls = '') => `<${tag}${cls ? ` class="${cls}"` : ''} data-en="${en}" data-el="${el}">${l === 'el' ? el : en}</${tag}>`
const out = ' target="_blank" rel="noopener"'
const RS = 'https://roarstars.com/', BV = (l) => `https://boulevart.gr/${l === 'el' ? 'el/' : ''}`

// cur: the site we are on; p: the way up to themadlions.com's root; home: its first page in this language
const addr = (p, home, l) => ({ home, aibsent: `${p}aibsent/`, lab: `${p}lab/`, roarstars: RS, boulevart: BV(l) })
const away = (k, cur) => (k === 'boulevart' || (k === 'roarstars' && cur !== 'roarstars') ? out : '')

// letters only in the line, no icons (Alex, 26 Dec); the flask and the star stay on the doors and in the list
export function top(cur, p, home, l = 'en') {
  const a = addr(p, home, l)
  const N = [['home', '<span>The <b>Mad</b><i> Lions</i></span>'], ['aibsent', '<span><b>Aibsent</b><i> Studios</i></span>'], ['lab', '<b>Lab</b>'], ['roarstars', '<span>Roar<b class="r2">Stars</b></span>'], ['boulevart', '<span><b>Boulevart</b><i> Studios</i></span>']]
  return `<nav class="fam" aria-label="The Mad Lions family">${N.map(([k, t]) => `<a href="${k === 'roarstars' && cur === k ? '/' : a[k]}"${k === cur ? ` class="on${k === 'roarstars' ? ' gold' : ''}" aria-current="true"` : ''}${away(k, cur)}>${t}</a>`).join('')}</nav>`
}

export function doors(p, home, l = 'en') {
  const a = addr(p, home, l)
  const D = [
    ['aibsent', `${p}family/aibsent.webp`, '50% 50%', ['Post and AI studio', 'Στούντιο post και AI'], '<b>AIBSENT</b>', ['Editing, color, CGI and films made with AI.', 'Μοντάζ, χρώμα, CGI και ταινίες με AI.'], ['See the studio', 'Δες το στούντιο']],
    ['lab', `${p}family/lab.webp`, '62% 50%', ['Our own software', 'Δικό μας software'], `${FLASK}<span>THE <b>LAB</b></span>`, ['The apps we build between films.', 'Οι εφαρμογές που φτιάχνουμε ανάμεσα στις ταινίες.'], ['Visit the Lab', 'Μπες στο Lab']],
    ['roarstars', `${p}roarstars.webp`, '30% 50%', ['Our e-shop', 'Το e-shop μας'], `${STAR}<span>ROAR<b>STARS</b></span>`, ['Apps, plugins and services for people who make films.', 'Εφαρμογές, plugins και υπηρεσίες για όσους κάνουν ταινίες.'], ['Visit the e-shop', 'Μπες στο e-shop']],
    ['boulevart', `${p}family/boulevart.webp`, '50% 50%', ['Our partner studio', 'Συνεργάτης μας'], '<b>BOULEVART</b>', ['Three stages for film, photo, podcasts and events.', 'Τρία πλατό για γυρίσματα, φωτογράφιση, podcast και events.'], ['See the stages', 'Δες τα πλατό']],
  ]
  return `<h2>${both('span', l, 'One team,', 'Μία ομάδα,')} ${both('b', l, 'four doors.', 'τέσσερις πόρτες.')}</h2>
    <div class="door-grid">
      ${D.map(([k, img, pos, s, t, d, go]) => `<a class="door${k === 'roarstars' ? ' gold' : ''}" href="${a[k]}"${away(k)}><img src="${img}" alt="" style="object-position:${pos}" loading="lazy" decoding="async">${both('small', l, ...s)}<strong>${t}</strong>${both('span', l, ...d, 'd')}${both('em', l, ...go)}</a>`).join('\n      ')}
    </div>`
}

export function foot(cur, p, home, l = 'en') {
  const a = addr(p, home, l), P = `${RS}products/`
  const C = [
    ['home', 'The <b>Mad</b> Lions', ['Film production', 'Παραγωγή ταινιών'], [[`${home}#work`, 'Work', 'Δουλειά'], [`${home}#services`, 'Services', 'Υπηρεσίες'], [`${home}#about`, 'About', 'Εμείς'], [`${home}#contact`, 'Contact', 'Επαφή']]],
    ['aibsent', '<b>Aibsent</b> Studios', ['Post, CGI and AI', 'Post, CGI και AI'], [[a.aibsent, 'Editing and color', 'Μοντάζ και χρώμα'], [a.aibsent, 'CGI and VFX', 'CGI και VFX'], [a.aibsent, 'Films made with AI', 'Ταινίες με AI']]],
    ['lab', `${FLASK}The <b>Lab</b>`, ['Apps in beta', 'Εφαρμογές σε beta'], [[`${a.lab}roarwriter/`, 'RoarWriter'], [`${a.lab}roarlist/`, 'RoarList'], [`${a.lab}roarkit/`, 'RoarKit'], [`${a.lab}roarloop/`, 'RoarLoop'], [a.lab, 'All of the Lab', 'Όλο το Lab']]],
    ['roarstars', `${STAR}Roar<b>Stars</b>`, ['Our e-shop', 'Το e-shop μας'], [[`${P}roarmail/`, 'RoarMail'], [`${P}roarme/`, 'RoarMe'], [`${P}roartransfer-pro/`, 'RoarTransfer Pro'], [`${P}editpanel/`, 'EditPanel'], [RS, 'Everything in the shop', 'Όλο το e-shop']]],
    ['boulevart', '<b>Boulevart</b> Studios', ['Our partner studio', 'Συνεργάτης μας'], [[`${a.boulevart}#stages`, 'The three stages', 'Τα τρία πλατό'], [`${a.boulevart}booking`, 'Book a stage', 'Κράτηση πλατό']]],
  ]
  return `<aside class="famfoot" aria-label="Everything by The Mad Lions"><div>${C.map(([k, t, s, ls]) => `<div><h3><a href="${a[k]}"${away(k, cur)}>${t}</a></h3>${both('p', l, ...s)}<ul>${ls.map(([h, en, el = en]) => `<li><a href="${h}"${away(k, cur)}>${en === el ? en : both('span', l, en, el)}</a></li>`).join('')}</ul></div>`).join('')}</div></aside>`
}
