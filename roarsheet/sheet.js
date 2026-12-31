'use strict';
/* RoarSheet: the call sheet itself. Its shape, how it is cleaned, the weather and the sun, how it is drawn, its links and its
   calendar file. No account here, so the crew's page needs only this and the first lines of app.js. */
const ACCENTS = ['#d40000','#C8503F','#E0A33A','#3F8F6B','#3D6FD8','#8A5CD6','#D9467A','#FFFFFF'];
const BLOCK_DEFS = {
  groupcalls: 'Calls ανά ομάδα',
  location:   'Τοποθεσία',
  program:    'Πρόγραμμα',
  scenes:     'Σκηνές',
  cast:       'Cast',
  crew:       'Crew',
  contacts:   'Επαφές παραγωγής',
  note:       'Σημείωση',
};
// what has a switch (Alex, 23 Oct): only what comes on its own (weather, sun) and the cover photo;
// every typed field shows when it is filled and stays out when empty
const OLD_DETAILS = { wrap: o => { o.day.wrapTime = ''; }, lunch: o => { o.lunch = ''; }, tagline: o => { o.tagline = ''; },
  parking: o => { o.loc.parking = ''; }, hospital: o => { o.loc.hospital = ''; } };

/* ---------- helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clone = o => JSON.parse(JSON.stringify(o));
function h(tag, attrs = {}, ...kids){
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})){
    if (v == null || v === false) continue;
    if (k === 'value' && tag === 'textarea') el.value = v; // a textarea has no value attribute: it would open empty over what is saved
    else if (k === 'class') el.className = v;
    else if (k === 'html') el.innerHTML = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k in el && typeof v !== 'string') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat()){ if (kid == null || kid === false) continue; el.append(kid.nodeType ? kid : document.createTextNode(kid)); }
  return el;
}
const ICON = {
  dup:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="12" height="12" rx="2.5"/><path d="M5 15H4a1 1 0 01-1-1V4a1 1 0 011-1h10a1 1 0 011 1v1"/></svg>',
  stats:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
  back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
  share:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12v7a2 2 0 002 2h12a2 2 0 002-2v-7"/><path d="M16 6l-4-4-4 4"/><path d="M12 2v13"/></svg>',
  up:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 15l6-6 6 6"/></svg>',
  down:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 9l6 6 6-6"/></svg>',
  x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  pin:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.2-7-11a7 7 0 0114 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>',
  phone:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 01-2.2 2 19.8 19.8 0 01-8.6-3.1 19.5 19.5 0 01-6-6A19.8 19.8 0 012.1 4.2 2 2 0 014.1 2h3a2 2 0 012 1.7c.1.9.4 1.8.7 2.7a2 2 0 01-.5 2.1L8 9.8a16 16 0 006 6l1.3-1.3a2 2 0 012.1-.4c.9.3 1.8.6 2.7.7a2 2 0 011.7 2z"/></svg>',
  cal:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>',
  sun:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  set:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M17 18a5 5 0 00-10 0"/><path d="M12 9V2M4.2 10.2l1.4 1.4M1 18h2M21 18h2M18.4 11.6l1.4-1.4M23 22H1M16 5l-4 4-4-4"/></svg>',
  drop:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.7l5.7 5.6a8 8 0 11-11.4 0z"/></svg>',
  nav:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l19-9-9 19-2-8-8-2z"/></svg>',
  cloud:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 19a4.5 4.5 0 00.4-9 6.5 6.5 0 00-12.5 1.7A3.8 3.8 0 006 19z"/></svg>',
  plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12h14"/></svg>',
  search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
  tiles:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/></svg>',
  rows:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',
  trash:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',
  eye:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  pen:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l1-4L16 5l3 3L8 19z"/></svg>',
  clock:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/></svg>',
  plan:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6h11M9 12h11M9 18h11"/><path d="M4.5 6h.01M4.5 12h.01M4.5 18h.01"/></svg>',
  people:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><path d="M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.9c1.9.8 3.1 2.5 3.5 5.1"/></svg>',
  look:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 0 0 16z" fill="currentColor" stroke="none"/></svg>',
  reload:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 1 0-2.3 6.2M20 5v6h-6"/></svg>',
};

/* ---------- model ---------- */
// the day here, not in Greenwich: toISOString() gave yesterday's date to whoever made a call sheet after midnight
function isoDay(plus = 0, from){
  const d = from ? new Date(from + 'T12:00:00') : new Date(); d.setDate(d.getDate() + plus);
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
}
function blankOrdino(){
  return {
    v: 1, id: uid(), createdAt: Date.now(), updatedAt: Date.now(),
    look: { theme: 'glass', accent: '#d40000', size: 'normal', header: 'centred', lang: LANG },
    project: { title: '', artist: '', company: '', logo: '', cover: '', coverPos: { x: 50, y: 40, z: 1, o: 0.25 } },
    day: { date: isoDay(), index: 1, count: 1, callTime: '08:00', wrapTime: '', label: T('GENERAL ORDINO'), unit: '' },
    details: { cover: true, weather: true, sun: true },
    blocks: Object.keys(BLOCK_DEFS).map(key => ({ key, on: ['groupcalls','location','program','note'].includes(key), title: '' })),
    groupCalls: [ { who: 'Production crew', time: '07:00' }, { who: 'Cast / Make-up', time: '07:30' } ],
    loc: { name: '', address: '', link: '', contact: '', phone: '', parking: '', hospital: '', lat: '', lon: '' },
    lunch: '',
    program: [ { from: '08:00', to: '09:00', what: T('Προετοιμασία') }, { from: '09:00', to: '13:00', what: T('Γύρισμα') } ],
    scenes: [], cast: [], crew: [], contacts: [], extraLocs: [],
    notes: '', tagline: '',
  };
}
const PICTURE = /^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/;
const isObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
const HEX = /^#[0-9a-f]{6}$/i;
const LISTS = { groupCalls: ['time', 'who'], program: ['from', 'to', 'what'], scenes: ['num', 'desc', 'meta'], cast: ['name', 'role', 'time', 'phone'],
  crew: ['name', 'role', 'time', 'phone'], contacts: ['name', 'role', 'phone', 'time'], extraLocs: ['name', 'address', 'link'] };
const str = (x, max = 4000) => (typeof x === 'string' ? x : typeof x === 'number' && Number.isFinite(x) ? String(x) : '').slice(0, max);
/* A call sheet comes from a link anyone can make, so nothing in it is taken as it is (security checks, 26 and 31 Dec 2026): texts are
   only texts, pictures only pictures, numbers only numbers, and each choice is one of its own list. A field from a newer version stays. */
function normalize(o){
  o = isObj(o) ? o : {};
  const b = blankOrdino(), out = Object.assign({}, b, o);
  for (const k of ['look', 'project', 'day', 'details', 'loc']) out[k] = Object.assign({}, b[k], isObj(o[k]) ? o[k] : {});
  const L = out.look, was = isObj(o.look) ? o.look : {};
  L.lang = was.lang === 'en' ? 'en' : 'el'; // those made before 31 Dec 2026 say nothing and are Greek
  if (!['dark', 'glass', 'light'].includes(L.theme)) L.theme = 'glass';
  if (!['normal', 'small'].includes(L.size)) L.size = 'normal';
  if (!['centred', 'left'].includes(L.header)) L.header = 'centred';
  if (!HEX.test(L.accent)) L.accent = '#d40000';
  const P = out.project, cp = isObj(P.coverPos) ? P.coverPos : {};
  for (const k of ['title', 'artist', 'company']) P[k] = str(P[k], 300);
  for (const k of ['logo', 'cover', 'thumb']) P[k] = PICTURE.test(P[k]) ? P[k] : '';
  P.coverPos = {};
  for (const [k, [d, min, max]] of Object.entries({ x: [50, 0, 100], y: [40, 0, 100], z: [1, 1, 2.5], o: [0.25, 0, 0.85] })){
    const v = cp[k] == null || cp[k] === '' ? NaN : Number(cp[k]); P.coverPos[k] = Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : d; }
  const D = out.day;
  for (const k of ['callTime', 'wrapTime', 'label', 'unit']) D[k] = str(D[k], 200);
  D.date = /^\d{4}-\d{2}-\d{2}$/.test(D.date) ? D.date : '';
  for (const k of ['index', 'count']) D[k] = Math.max(1, Math.round(Number(D[k])) || 1);
  for (const k of ['name', 'address', 'link', 'contact', 'phone', 'parking', 'hospital']) out.loc[k] = str(out.loc[k]);
  const lat = parseFloat(out.loc.lat), lon = parseFloat(out.loc.lon), spot = Math.abs(lat) <= 90 && Math.abs(lon) <= 180;
  out.loc.lat = spot ? String(out.loc.lat).trim().slice(0, 12) : ''; out.loc.lon = spot ? String(out.loc.lon).trim().slice(0, 12) : '';
  if (spot && !/^-?\d+(\.\d+)?$/.test(out.loc.lat + '')) out.loc.lat = String(lat);
  if (spot && !/^-?\d+(\.\d+)?$/.test(out.loc.lon + '')) out.loc.lon = String(lon);
  for (const k of ['lunch', 'tagline']) out[k] = str(out[k], 500);
  out.notes = str(out.notes, 20000);
  for (const [k, cols] of Object.entries(LISTS)) out[k] = (Array.isArray(out[k]) ? out[k] : []).filter(isObj).slice(0, 400)
    .map(row => { const x = { ...row }; for (const c of cols) if (c in x) x[c] = str(x[c], 1000); return x; });
  const seen = new Set();
  out.blocks = (Array.isArray(o.blocks) ? o.blocks : b.blocks).filter(x => isObj(x) && Object.hasOwn(BLOCK_DEFS, x.key) && !seen.has(x.key) && seen.add(x.key))
    .map(x => ({ ...x, on: x.on !== false, title: str(x.title, 120) }));
  for (const key of Object.keys(BLOCK_DEFS)) if (!seen.has(key)) out.blocks.push({ key, on: false, title: '' });
  // before 23 Oct these had a switch: a value typed but switched off stays hidden, so it is cleared, then the switch goes
  for (const [k, clear] of Object.entries(OLD_DETAILS)){ if (out.details[k] === false) clear(out); delete out.details[k]; }
  for (const k of ['cover', 'weather', 'sun']) out.details[k] = out.details[k] !== false;
  return out;
}
// what the crew gets: a section that is switched off leaves with everything typed in it (31 Dec 2026; the database does the same)
const BLOCK_DATA = { groupcalls: ['groupCalls'], location: ['loc', 'extraLocs'], program: ['program'], scenes: ['scenes'], cast: ['cast'], crew: ['crew'], contacts: ['contacts'], note: ['notes'] };
function forCrew(o){
  const c = clone(o);
  for (const b of c.blocks) if (!b.on) for (const k of BLOCK_DATA[b.key]){
    if (k === 'loc') c.loc = { lat: c.loc.lat, lon: c.loc.lon }; // the spot stays, for the weather and the sun
    else if (k === 'notes') c.notes = ''; else c[k] = []; }
  return c;
}

/* ---------- images ---------- */
function loadImg(src){ return new Promise((res, rej) => { const img = new Image(); img.onload = () => res(img); img.onerror = rej; img.src = src; }); }
async function readImage(file, max, type = 'image/jpeg'){
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImg(url);
    let out = downscale(img, max, .8, type);
    // the database takes 2 MB a call sheet: a heavy picture is made lighter until it fits, so that saving never stops
    for (let m = max; out.length > 9e5 && m > 200;){ m *= .8; out = downscale(img, m, .7, type); }
    return out;
  } finally { URL.revokeObjectURL(url); }
}
function downscale(img, max, quality, type){
  const s = Math.min(1, max / img.naturalWidth, max * 1.4 / img.naturalHeight);
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(img.naturalWidth * s)); c.height = Math.max(1, Math.round(img.naturalHeight * s));
  const ctx = c.getContext('2d');
  if (type === 'image/jpeg'){ ctx.fillStyle = '#000'; ctx.fillRect(0, 0, c.width, c.height); }
  ctx.drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL(type, quality);
}
async function shrinkDataUrl(src, max, quality, type){
  if (!src) return '';
  try { return downscale(await loadImg(src), max, quality, type); } catch { return ''; }
}

/* ---------- share link (compressed into the URL fragment) ---------- */
const b64u = {
  enc(bytes){ let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''); },
  dec(str){ const s = atob(str.replace(/-/g,'+').replace(/_/g,'/')); const b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; },
};
async function pack(obj){
  const bytes = new TextEncoder().encode(JSON.stringify(obj));
  if (window.CompressionStream){
    const cs = new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'));
    return 'z' + b64u.enc(new Uint8Array(await new Response(cs).arrayBuffer()));
  }
  return 'j' + b64u.enc(bytes);
}
async function unpack(str){
  if (str.length > 3e6) throw new Error('too big');
  const kind = str[0], bytes = b64u.dec(str.slice(1));
  if (kind !== 'z') return JSON.parse(new TextDecoder().decode(bytes));
  // read piece by piece, and stop at 6 MB: a small link cannot unfold into something that freezes the phone
  const rd = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(), dec = new TextDecoder();
  let out = '', n = 0;
  for (;;){ const { done, value } = await rd.read(); if (done) break; n += value.length; if (n > 6e6){ rd.cancel(); throw new Error('too big'); } out += dec.decode(value, { stream: true }); }
  return JSON.parse(out + dec.decode());
}
/* ---------- weather (Open-Meteo, no key) ---------- */
// the drawing that goes with the weather: rain does not wear a sun
const wxIcon = c => c <= 1 ? ICON.sun : c <= 48 ? ICON.cloud : ICON.drop;
const wxCache = new Map();
const WX = {0:'Αίθριος',1:'Κυρίως αίθριος',2:'Λίγα σύννεφα',3:'Συννεφιά',45:'Ομίχλη',48:'Ομίχλη',51:'Ψιχάλες',53:'Ψιχάλες',55:'Ψιχάλες',61:'Βροχή',63:'Βροχή',65:'Δυνατή βροχή',66:'Παγωμένη βροχή',67:'Παγωμένη βροχή',71:'Χιόνι',73:'Χιόνι',75:'Πυκνό χιόνι',77:'Χιόνι',80:'Μπόρες',81:'Μπόρες',82:'Δυνατές μπόρες',85:'Χιονόπτωση',86:'Χιονόπτωση',95:'Καταιγίδα',96:'Καταιγίδα',99:'Καταιγίδα'};
// from here to sunTimes: the same lines as in the hub's copy (roardino/app.js), change them together
async function getWeather(lat, lon, date){
  if (!lat || !lon || !date) return null;
  const key = `${lat},${lon},${date}`;
  if (wxCache.has(key)) return wxCache.get(key);
  const p = (async () => {
    try {
      const u = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset&timezone=auto&start_date=${date}&end_date=${date}`;
      const r = await fetch(u); if (!r.ok) throw 0;
      const j = await r.json(); const d = j.daily; if (!d || !d.time || !d.time.length) throw 0;
      return { code: d.weather_code[0], max: Math.round(d.temperature_2m_max[0]), min: Math.round(d.temperature_2m_min[0]), rain: d.precipitation_probability_max[0], sunrise: (d.sunrise[0] || '').slice(11, 16), sunset: (d.sunset[0] || '').slice(11, 16) };
    } catch {
      // Forecast only reaches ~16 days ahead: the sun is worked out here, in the clock of the place itself (31 Dec 2026:
      // it used the reader's own clock, wrong for a crew in another country). With no zone, no time: never a wrong one.
      const zone = await zoneAt(lat, lon);
      if (!zone) wxCache.delete(key); // no signal: asked again the next time
      return { sunOnly: true, ...(zone ? sunTimes(+lat, +lon, date, zone) : {}) };
    }
  })();
  wxCache.set(key, p);
  return p;
}
// the time zone of a place, by name (Europe/Athens), so summer time is right on any date
async function zoneAt(lat, lon){
  try {
    const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=sunset&forecast_days=1&timezone=auto`);
    const zone = r.ok ? (await r.json()).timezone : '';
    new Intl.DateTimeFormat('en', { timeZone: zone || 'none' }); // throws for a name this browser does not know
    return zone;
  } catch { return ''; }
}
// how many minutes ahead of UTC a zone is at a moment
function zoneMinutes(at, zone){
  const f = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(at).map(x => [x.type, +x.value]));
  return Math.round((Date.UTC(f.year, f.month - 1, f.day, f.hour, f.minute) - at) / 6e4);
}
// NOAA-style sunrise/sunset approximation, in the clock of `zone` on that date.
function sunTimes(lat, lon, dateStr, zone){
  const at = Date.parse(dateStr + 'T12:00:00Z');
  if (isNaN(at)) return {};
  const rad = Math.PI / 180, day = Math.floor((at - Date.UTC(+dateStr.slice(0, 4), 0, 0)) / 864e5);
  const g = 2 * Math.PI / 365 * (day - 1);
  const eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  const decl = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
  const ha = Math.acos(Math.cos(90.833 * rad) / (Math.cos(lat * rad) * Math.cos(decl)) - Math.tan(lat * rad) * Math.tan(decl)) / rad;
  if (isNaN(ha)) return {};
  const tz = zoneMinutes(at, zone);
  const fmt = m => { m = ((Math.round(m) % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
  return { sunrise: fmt(720 - 4 * (lon + ha) - eq + tz), sunset: fmt(720 - 4 * (lon - ha) - eq + tz) };
}
async function geocode(q){
  const r = await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&accept-language=' + LANG + '&q=' + encodeURIComponent(q));
  const j = await r.json();
  return j && j[0] ? { lat: (+j[0].lat).toFixed(5), lon: (+j[0].lon).toFixed(5), label: j[0].display_name } : null;
}

/* ---------- ordino renderer (shared by preview + link) ---------- */
function fmtDate(iso, lang = LANG){
  if (!iso) return '';
  const d = new Date(iso + 'T12:00:00');
  const s = d.toLocaleDateString(LOCALE[lang], { weekday: 'long', day: 'numeric', month: 'long' });
  return s.charAt(0).toUpperCase() + s.slice(1);
}
function initials(n){ return String(n || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0] || '').join('').toUpperCase() || '?'; }
function telHref(p){ return 'tel:' + String(p).replace(/[^\d+]/g, ''); }
// links and phone numbers in one pass, so that a number inside a link does not break the link
function linkify(text){
  return esc(text).replace(/(https?:\/\/[^\s<]+)|(\+?\d[\d\s]{8,}\d)/g, (m, url, tel) => {
    if (tel) return `<a href="${telHref(tel)}">${tel}</a>`;
    const end = (url.match(/(?:[.,;:!?)\]]|&quot;|&#39;|&gt;)+$/) || [''])[0], u = end ? url.slice(0, -end.length) : url; // the full stop after a link is not part of it
    return `<a href="${u}" target="_blank" rel="noopener">${u}</a>${end}`;
  });
}
// a Google Maps link pasted in (Alex, 19 Oct): the map button opens exactly that place
// only Google's own addresses: google.com, google.gr, google.co.uk, never google.something-else.com
const MAPS_LINK = /^https:\/\/(maps\.app\.goo\.gl\/|goo\.gl\/maps\/|maps\.google\.(com|[a-z]{2}|com?\.[a-z]{2})\/|(www\.)?google\.(com|[a-z]{2}|com?\.[a-z]{2})\/maps[/?@])/i;
function mapsLink(loc){ const u = String(loc.link || '').trim(); return MAPS_LINK.test(u) ? u : ''; }
// the coordinates inside a long Google Maps link, for the weather and the sunset (a short maps.app.goo.gl link has none)
function coordsOf(u){
  const m = String(u || '').match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/) || String(u || '').match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) || String(u || '').match(/[?&](?:q|query|ll|center)=(-?\d+\.\d+),\s*(-?\d+\.\d+)/);
  return m ? { lat: (+m[1]).toFixed(5), lon: (+m[2]).toFixed(5) } : null;
}
// Directions and Open in Maps come only from the pasted Google Maps link (Alex, 19 Oct): never from the address or the looked-up spot
function mapsUrl(loc){ return mapsLink(loc); }
function dirUrl(loc){
  const u = mapsLink(loc), c = coordsOf(u);
  return c ? `https://www.google.com/maps/dir/?api=1&destination=${c.lat},${c.lon}` : u;
}
function isBreak(what){ return /break|διάλειμμα|φαγητ|lunch|γεύμα/i.test(what || ''); }

function wxChips(o, wx){
  const t = x => T(x, o.look.lang), det = o.details, out = [];
  if (wx && !wx.sunOnly && det.weather){
    out.push(`<span class="o-chip">${wxIcon(wx.code)}${esc(t(WX[wx.code] || ''))} · ${+wx.max}° / ${+wx.min}°</span>`);
    if (wx.rain != null) out.push(`<span class="o-chip">${ICON.drop}${+wx.rain}%</span>`);
  }
  if (wx && det.sun && wx.sunrise) out.push(`<span class="o-chip">${ICON.sun}${esc(wx.sunrise)}</span><span class="o-chip">${ICON.set}${esc(wx.sunset)}</span>`);
  return out.join('');
}
/* Draws the call sheet in root. The cover is a variable on root, set only when it changes, so that a picture is not read again at
   every letter typed; the weather fills its own place when it arrives, so nothing jumps. */
function paintOrdino(root, o, opts){
  if (root._cover !== o.project.cover){ root._cover = o.project.cover; root.style.setProperty('--cover', o.project.cover ? `url("${o.project.cover}")` : 'none'); }
  root.innerHTML = renderOrdino(o, opts);
  const put = wx => { const el = root.querySelector('.o-chips'); if (el) el.innerHTML = wxChips(o, wx); };
  const key = [o.loc.lat, o.loc.lon, o.day.date].join();
  if (root._wxKey === key && root._wx) put(root._wx);
  clearTimeout(root._wxT);
  if (!(o.details.weather || o.details.sun) || !o.loc.lat || !o.day.date) return;
  root._wxT = setTimeout(async () => { const wx = await getWeather(o.loc.lat, o.loc.lon, o.day.date); if (wx && key === [o.loc.lat, o.loc.lon, o.day.date].join()){ root._wx = wx; root._wxKey = key; put(wx); } }, root._wxKey ? 400 : 0);
}
// the chosen colour as it is for surfaces, --ink for words on it, and --acc-t for words in it: lighter on the dark sheets, darker on the light one, until it reads
const lum = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((a, v, i) => a + v * [.2126, .7152, .0722][i], 0);
function accentVars(c, light){
  let t = c;
  for (let n = 0; n < 9 && (light ? lum(t) > .183 : lum(t) < .24); n++) t = '#' + [1, 3, 5].map(i => Math.round(parseInt(t.slice(i, i + 2), 16) * .88 + (light ? 0 : 255 * .12)).toString(16).padStart(2, '0')).join('');
  return `--acc:${c};--ink:${lum(c) > .5 ? '#16150f' : '#fff'};--acc-t:${t}`;
}
function renderOrdino(o, { interactive = true, updatedAt = null } = {}){
  const L = o.look, P = o.project, D = o.day, det = o.details;
  const cover = det.cover && P.cover;
  const cp = P.coverPos;
  const t = x => T(x, L.lang); // the language of this call sheet, whoever reads it
  const blockTitle = b => esc(b.title || t(BLOCK_DEFS[b.key]));
  const sec = (b, inner) => `<section class="o-card"><h3 class="o-h">${blockTitle(b)}</h3>${inner}</section>`;

  const blocks = o.blocks.filter(b => b.on).map(b => {
    switch (b.key){
      case 'groupcalls': {
        const rows = o.groupCalls.filter(r => r.who || r.time);
        if (!rows.length) return '';
        return sec(b, `<div class="o-rows">${rows.map(r => `<div class="o-r"><span class="t">${esc(r.time)}</span><span class="w">${esc(r.who)}</span></div>`).join('')}</div>`);
      }
      case 'location': {
        const l = o.loc;
        // more places of the day (Alex, 19 Oct): name · address, and Directions to each
        const extra = (o.extraLocs || []).filter(x => x.name || x.address || mapsLink(x));
        if (!l.name && !l.address && !mapsLink(l) && !extra.length) return '';
        const m = mapsUrl(l), d = dirUrl(l);
        return sec(b, `
          ${l.name ? `<div class="o-loc-name">${esc(l.name)}</div>` : ''}
          ${l.address ? `<div class="o-loc-addr">${esc(l.address)}</div>` : ''}
          ${l.contact || l.phone ? `<div class="o-loc-who">${esc(l.contact || '')}${l.contact && l.phone ? ' · ' : ''}${l.phone ? `<a href="${telHref(l.phone)}">${esc(l.phone)}</a>` : ''}</div>` : ''}
          ${d || m ? `<div class="o-btns o-btns-2">
            ${d ? `<a class="o-btn acc" href="${esc(d)}" target="_blank" rel="noopener">Directions</a>` : ''}
            ${m ? `<a class="o-btn" href="${esc(m)}" target="_blank" rel="noopener">Open in Maps</a>` : ''}
          </div>` : ''}

          ${l.parking ? `<div class="o-kv"><span class="k">Parking</span><span class="v">${esc(l.parking)}</span></div>` : ''}
          ${l.hospital ? `<div class="o-kv"><span class="k">${t("Πλησιέστερο νοσοκομείο")}</span><span class="v">${linkify(l.hospital)}</span></div>` : ''}
          ${extra.length ? `<div class="o-xloc"><div class="o-xloc-h">Extra Locations</div>${extra.map(x => {
            const xd = dirUrl(x);
            return `<div class="o-xloc-r"><span>${x.name ? `<b>${esc(x.name)}</b>` : ''}${x.name && x.address ? ' · ' : ''}${esc(x.address || '')}</span>${xd ? `<a href="${esc(xd)}" target="_blank" rel="noopener">Directions</a>` : ''}</div>`;
          }).join('')}</div>` : ''}`);
      }
      case 'program': {
        const rows = o.program.filter(r => r.what || r.from);
        if (!rows.length) return '';
        return sec(b, `<div class="o-tl">${rows.map(r => `<div class="o-tl-i${isBreak(r.what) ? ' brk' : ''}"><div class="o-tl-time">${esc(r.from)}${r.to ? ' – ' + esc(r.to) : ''}</div><div class="o-tl-what">${esc(r.what)}</div></div>`).join('')}</div>`);
      }
      case 'scenes': {
        const rows = o.scenes.filter(r => r.num || r.desc);
        if (!rows.length) return '';
        return sec(b, `<div class="o-rows">${rows.map(r => `<div class="o-r"><span class="t">${esc(r.num)}</span><span class="w">${esc(r.desc)}${r.meta ? `<small>${esc(r.meta)}</small>` : ''}</span></div>`).join('')}</div>`);
      }
      case 'cast': case 'crew': case 'contacts': {
        const rows = o[b.key].filter(r => r.name);
        if (!rows.length) return '';
        return sec(b, `<div class="o-people">${rows.map(r => {
          const tag = r.phone && interactive ? 'a' : 'div';
          const href = r.phone && interactive ? ` href="${telHref(r.phone)}"` : '';
          const end = r.time ? esc(r.time) : (r.phone ? ICON.phone : '');
          return `<${tag} class="o-p"${href}><span class="o-av">${esc(initials(r.name))}</span><span><div class="n">${esc(r.name)}</div>${r.role ? `<div class="r">${esc(r.role)}</div>` : ''}</span><span class="e">${end}</span></${tag}>`;
        }).join('')}</div>`);
      }
      case 'note':
        return o.notes ? sec(b, `<div class="o-note">${linkify(o.notes)}</div>`) : '';
    }
    return '';
  }).join('');

  const accent = L.accent && L.accent.toLowerCase() !== '#ffffff' ? L.accent : (L.theme === 'light' ? '#1b1a18' : '#ffffff');
  const accentStyle = accentVars(accent, o.look.theme === 'light');

  return `
  <div class="ord t-${esc(L.theme)} s-${esc(L.size)}" style="${accentStyle}" lang="${esc(L.lang || LANG)}">
    ${cover ? `<div class="bgblur"></div><div class="glassveil"></div>` : ''}
    <header class="o-hero${cover ? '' : ' nocover'}">
      ${cover ? `<div class="o-cover" style="background-position:${cp.x}% ${cp.y}%;transform:scale(${cp.z});transform-origin:${cp.x}% ${cp.y}%"></div><div class="o-shade-dim" style="opacity:${cp.o}"></div><div class="o-shade"></div>` : ''}
      ${P.logo ? `<img class="o-logo" src="${P.logo}" alt="">` : ''}
      <div class="o-head ${L.header === 'centred' ? 'centred' : ''}">
        ${D.label ? `<span class="o-label">${esc(D.label)}</span>` : ''}
        <h1 class="o-title">${esc(P.title || t("Χωρίς τίτλο"))}</h1>
        ${P.artist ? `<div class="o-artist">${esc(P.artist)}</div>` : ''}
        ${D.date ? `<div><span class="o-date">${ICON.cal.replace('<svg', '<svg width="15" height="15"')}${esc(fmtDate(D.date, L.lang))}${D.count > 1 ? ` · ${t("Ημέρα")} ${esc(D.index)}/${esc(D.count)}` : ''}</span></div>` : ''}
      </div>
    </header>
    <main class="o-body">
      <section class="o-card">
        <div class="o-call">
          <div><div class="o-call-k">Call</div><div class="o-call-time">${esc(D.callTime || '--:--')}</div></div>
          <div class="o-call-side">
            ${D.wrapTime ? `<span>Wrap <b>${esc(D.wrapTime)}</b></span>` : ''}
            ${o.lunch ? `<span>Break <b>${esc(o.lunch)}</b></span>` : ''}
            ${D.unit ? `<span>${esc(D.unit)}</span>` : ''}
          </div>
        </div>
        <div class="o-chips"></div>
      </section>
      ${o.tagline ? `<div class="o-tag">${esc(o.tagline)}</div>` : ''}
      ${blocks}
      <footer class="o-foot">
        ${interactive ? `<div class="o-btns">${D.date ? `<button class="o-btn" data-act="ics" type="button">${ICON.cal}${t("Στο ημερολόγιο")}</button>` : ''}${navigator.share ? `<button class="o-btn" data-act="share" type="button">${ICON.share}${t("Κοινοποίηση")}</button>` : ''}</div>` : ''}
        ${P.company ? `<div class="o-made">${esc(P.company)}</div>` : ''}
        ${updatedAt ? `<div class="o-made" style="letter-spacing:.04em;text-transform:none">${t("Ενημερώθηκε")} ${esc(new Date(updatedAt).toLocaleString(LOCALE[L.lang], { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }))}</div>` : ''}
        <a class="o-made" href="${esc(location.origin + location.pathname)}#home" target="_blank" rel="noopener">Made with <b>ROAR</b>SHEET</a>
        <a class="o-made" style="letter-spacing:.04em;text-transform:none" href="${esc(new URL('../legal/roarsheet/?lang=' + L.lang + '#privacy', location.href).href)}" target="_blank" rel="noopener">${t("Απόρρητο")}</a>
      </footer>
    </main>
  </div>`;
}

function icsFor(o){
  const D = o.day, d = D.date.replace(/-/g, ''), hm = s => s.replace(':', '') + '00', call = /^\d\d:\d\d$/.test(D.callTime) ? D.callTime : '08:00';
  let wrap = /^\d\d:\d\d$/.test(D.wrapTime) ? D.wrapTime : '';
  if (!wrap) wrap = String((+call.slice(0, 2) + 10) % 24).padStart(2, '0') + call.slice(2); // no wrap typed: ten hours, into the next day if need be
  const endDay = wrap <= call ? isoDay(1, D.date).replace(/-/g, '') : d;
  const clean = s => String(s || '').replace(/([,;\\])/g, '\\$1').replace(/\r?\n/g, '\\n');
  // a line of a calendar file holds 75 bytes; the rest goes on the next one
  const fold = l => { const enc = new TextEncoder(); let out = '', n = 0; for (const c of l){ const b = enc.encode(c).length; if (n + b > 73){ out += '\r\n '; n = 1; } out += c; n += b; } return out; };
  const on = k => o.blocks.some(b => b.key === k && b.on);
  const desc = [D.label, o.project.artist, ...(on('program') ? o.program.map(p => `${p.from || ''}${p.to ? '-' + p.to : ''} ${p.what || ''}`.trim()) : []), on('note') ? o.notes : ''].filter(Boolean).join('\n');
  // the same day keeps the same name, so adding it again after a change replaces it instead of standing twice
  const id = new URLSearchParams(location.search).get('t') || [...(o.project.title + D.date)].reduce((a, c) => (a * 31 + c.codePointAt(0)) >>> 0, 7).toString(36);
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//RoarSheet//EL', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT', 'UID:' + clean(id) + '@roarsheet',
    'SEQUENCE:' + Math.floor(Date.now() / 6e4 % 1e9), 'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z',
    'DTSTART:' + d + 'T' + hm(call), 'DTEND:' + endDay + 'T' + hm(wrap), 'SUMMARY:' + clean((o.project.title || T("Γύρισμα", o.look.lang)) + ' · Call ' + D.callTime),
    'LOCATION:' + (on('location') ? clean([o.loc.name, o.loc.address].filter(Boolean).join(', ')) : ''), 'DESCRIPTION:' + clean(desc),
    'BEGIN:VALARM', 'TRIGGER:-PT90M', 'ACTION:DISPLAY', 'DESCRIPTION:Call', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].map(fold).join('\r\n') + '\r\n';
}
function wireOrdinoActions(root, o){
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    if (b.dataset.act === 'ics'){
      const blob = new Blob([icsFor(o)], { type: 'text/calendar' });
      const url = URL.createObjectURL(blob);
      const a = h('a', { href: url, download: (o.project.title || 'ordino').replace(/[^\p{L}\d]+/gu, '-') + '.ics' });
      document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60e3);
    }
    if (b.dataset.act === 'share') navigator.share({ title: o.project.title || T('Ordino'), url: location.href }).catch(() => {});
  });
}

