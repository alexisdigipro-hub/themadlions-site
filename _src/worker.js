// The Cloudflare Worker `roarstars`. It serves one commit of this branch (BASE) and puts on it what the panel at /admin/ says:
// the theme, the announcement, and per product the words, the pause and the hiding. If the settings cannot be read, the last
// ones known are used, and with none the site is as it was built. Source of the live Worker: change it here first.
const BASE = "https://raw.githubusercontent.com/alexisdigipro-hub/themadlions-site/__SHA__";
const SETTINGS = "https://naibamqexcqnqhbbqafa.supabase.co/rest/v1/shop_settings?select=key,value";
const PUBLIC_KEY = "sb_publishable_o1OB_ohozPq1Xr2jg2ZSHA_3GsusXFL"; // the public one, made to be seen
const THEMES = ["classic", "store"];
const LOOKS = ["dark", "light", "auto"]; // of the theme store; kept in products._look, so the database needed no change
const TYPES = { html: "text/html; charset=utf-8", css: "text/css; charset=utf-8", js: "text/javascript; charset=utf-8", svg: "image/svg+xml", txt: "text/plain; charset=utf-8", xml: "application/xml", webp: "image/webp", jpg: "image/jpeg", png: "image/png", woff2: "font/woff2", pkg: "application/octet-stream" };
// old names of the products: a real redirect, so search engines move with them
const MOVED = { "/products/roarfx-editing": "/products/editpanel/", "/products/roarlens": "/products/roarfx-lens/", "/products/roarmask": "/products/roarfx-mask/", "/products/roartransfer": "/products/roartransfer-pro/" };
const ext = (p) => (p.split("/").pop().includes(".") ? p.split(".").pop().toLowerCase() : "");
// null: GitHub says that there is no such file. Any other failure is tried once more and then thrown, so that a short trouble there
// never becomes a "not found" for a page that exists. Only good answers are kept for long, failures not at all.
const KEEP = { cacheEverything: true, cacheTtlByStatus: { "200-299": 86400, "404": 60, "300-403": -1, "405-599": -1 } };
async function get(path) {
  for (let i = 0; ; i++) {
    let r = null, why = "";
    try { r = await fetch(BASE + path, { cf: KEEP }); } catch (e) { why = String(e); }
    if (r && r.ok) return r;
    if (r && (r.status === 404 || r.status === 400)) return null; // 400: an address no file can have
    why = why || "status " + r.status;
    if (r && r.body) await r.body.cancel();
    if (i) throw new Error("GitHub did not give " + path + ": " + why);
    await new Promise((go) => setTimeout(go, 150));
  }
}
// The settings come from the database in 0.1 to 0.3 s, so no visitor waits for them when a copy of the last two minutes exists: the page
// goes out with the copy, and one older than 10 s is renewed behind it. The copy is in this Worker's memory and in Cloudflare's cache of
// the city. After a save the panel gives its own browser the cookie rs_fresh, which always reads the database.
const KEPT = "https://roarstars.com/__settings", OLD = 120000, RENEW = 10000;
let known = {}, readAt = 0, triedAt = 0;
async function read(ctx) {
  triedAt = Date.now();
  try {
    const r = await fetch(SETTINGS, { headers: { apikey: PUBLIC_KEY }, signal: AbortSignal.timeout(1500) });
    if (r.ok) {
      known = Object.fromEntries((await r.json()).map((x) => [x.key, x.value]));
      ctx.waitUntil(caches.default.put(KEPT, Response.json({ at: Date.now(), set: known }, { headers: { "cache-control": "max-age=86400" } })).catch(() => {}));
    }
  } catch (e) {}
  readAt = Date.now(); // also after a failure: a slow database must not hold every visitor
  return known;
}
async function settings(ctx, fresh) {
  if (!fresh && Date.now() - readAt > OLD) try {
    const c = await caches.default.match(KEPT), k = c && await c.json();
    if (k && k.at > readAt) { known = k.set; readAt = k.at; }
  } catch (e) {}
  const age = Date.now() - readAt;
  if (fresh || age > OLD) return read(ctx);
  if (age > RENEW && Date.now() - triedAt > RENEW) ctx.waitUntil(read(ctx));
  return known;
}
const cookie = (req, n) => ((req.headers.get("cookie") || "").match(new RegExp("(?:^|;\\s*)" + n + "=(\\w+)")) || [])[1];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// RoarAiLookFixer 1.8 (it was AiRemover in the Lab, then AiFix here; the address stays /products/aifix/). Free until the end of 20 May 2027, Athens time; from 21 May 2027 00:00 Athens
// (2027-05-20T21:00Z) the price is €18 plus VAT where it applies, with no step by hand: every request reads the clock.
// DOWNLOAD: the link of the build for Mac, empty until it exists. BUY: the Paddle key for data-buy, empty until the price exists in Paddle.
const AIFIX = { until: Date.UTC(2027, 4, 20, 21, 0, 0), price: 18, vat: 0.24, DOWNLOAD: "", BUY: "" };
const aifixFree = (now = Date.now()) => now < AIFIX.until;
function aifixView(now = Date.now()) {
  const free = aifixFree(now), gross = (AIFIX.price * (1 + AIFIX.vat)).toFixed(2);
  const act = free
    ? (AIFIX.DOWNLOAD ? `<a class="pill g" href="${esc(AIFIX.DOWNLOAD)}">Download RoarAiLookFixer 1.8</a>` : `<span class="pill off">Download soon</span>`)
    : (AIFIX.BUY ? `<button class="pill g" type="button" data-buy="${esc(AIFIX.BUY)}" data-app="aifix">Get RoarAiLookFixer</button>` : `<span class="pill off">Orders open soon</span>`);
  return { free, gross, act,
    price: free ? "Free" : "€" + AIFIX.price,
    small: free ? "limited offer, until 20 May 2027" : "once, plus VAT where it applies (€" + gross + " with Greek VAT 24%)",
    cap: free ? "Free" : "€" + AIFIX.price, capSmall: free ? "until 20 May" : "once" };
}
const AIFIX_ONE = "Real skin and film texture for AI video, in DaVinci Resolve.";
// written by build.mjs from _src/tour.mjs, do not edit by hand
const AIFIX_TOUR = "<section class=\"sh pv\"><div class=\"hd\"><h2>Preview</h2></div><img src=\"/img/t/aifix-panel.webp?v=102\" alt=\"A shot of a woman on a street at night, with skin and film texture by RoarAiLookFixer\" width=\"1600\" height=\"1000\"></section>\n<section class=\"sh\" id=\"before-after\"><div class=\"hd mid\"><h2>Before and after</h2></div><div class=\"bas\"><figure class=\"ba\"><div class=\"bx\"><img src=\"/img/t/aifix-ba1a.webp?v=102\" alt=\"A close face, first smooth, then with pores and fine lines\" width=\"1200\" height=\"750\" loading=\"lazy\" decoding=\"async\"><img src=\"/img/t/aifix-ba1b.webp?v=102\" alt=\"\" width=\"1200\" height=\"750\" loading=\"lazy\" decoding=\"async\"><span>Before</span><span>After</span><i></i><input type=\"range\" min=\"0\" max=\"100\" value=\"50\" aria-label=\"The skin: how much of the before you see\"></div><figcaption><b>The skin</b>Drag the line. The same face, as the AI made it, then with Close-up Skin.</figcaption></figure><figure class=\"ba\"><div class=\"bx\"><img src=\"/img/t/aifix-ba2a.webp?v=102\" alt=\"A woman on a street, first clean, then with the grain and soft lights of film\" width=\"1200\" height=\"750\" loading=\"lazy\" decoding=\"async\"><img src=\"/img/t/aifix-ba2b.webp?v=102\" alt=\"\" width=\"1200\" height=\"750\" loading=\"lazy\" decoding=\"async\"><span>Before</span><span>After</span><i></i><input type=\"range\" min=\"0\" max=\"100\" value=\"50\" aria-label=\"The whole shot: how much of the before you see\"></div><figcaption><b>The whole shot</b>Clean and digital, then as 16mm Documentary.</figcaption></figure></div></section>\n<section class=\"sh\" id=\"how\"><div class=\"hd mid\"><h2>One AI shot, start to finish</h2></div><p class=\"tl\">A close shot made with an AI video model. The light is good, but the skin is too smooth and the picture too clean. One effect on one clip.</p><ol class=\"ts\"><li><div class=\"th\"><h3>Add it to the clip</h3><p>It is in the Effects of DaVinci Resolve Studio, under RoarFx. Drag it on the shot, after the balance and before the strong grade.</p></div><figure><img src=\"/img/t/aifix-1a.webp?v=102\" alt=\"RoarAiLookFixer: you drag here for “Add it to the clip”\" width=\"1000\" height=\"625\" loading=\"lazy\" decoding=\"async\"><figcaption>You drag</figcaption></figure><figure><img src=\"/img/t/aifix-1b.webp?v=102\" alt=\"The shot as it came, untouched\" width=\"1000\" height=\"625\" loading=\"lazy\" decoding=\"async\"><figcaption>The shot as it came, untouched</figcaption></figure></li><li><div class=\"th\"><h3>Pick a look</h3><p>Start from a ready one, such as Natural Film, Close-up Skin or 16mm Documentary. It sets everything else.</p></div><figure><img src=\"/img/t/aifix-2a.webp?v=102\" alt=\"RoarAiLookFixer: you choose here for “Pick a look”\" width=\"1000\" height=\"625\" loading=\"lazy\" decoding=\"async\"><figcaption>You choose</figcaption></figure><figure><img src=\"/img/t/aifix-2b.webp?v=102\" alt=\"Natural Film\" width=\"1000\" height=\"625\" loading=\"lazy\" decoding=\"async\"><figcaption>Natural Film</figcaption></figure></li><li><div class=\"th\"><h3>Check what it takes for skin</h3><p>Set View to Skin Mask. What is bright gets the skin texture. If a red sign is in it, as here, make Mask Width smaller.</p></div><figure><img src=\"/img/t/aifix-3a.webp?v=102\" alt=\"RoarAiLookFixer: you choose here for “Check what it takes for skin”\" width=\"1000\" height=\"625\" loading=\"lazy\" decoding=\"async\"><figcaption>You choose</figcaption></figure><figure><img src=\"/img/t/aifix-3b.webp?v=102\" alt=\"The face, bright\" width=\"1000\" height=\"625\" loading=\"lazy\" decoding=\"async\"><figcaption>The face, bright</figcaption></figure></li><li><div class=\"th\"><h3>Bring back the pores</h3><p>It finds the face and puts more texture where a real one has it. Move Pores until it feels right.</p></div><figure><img src=\"/img/t/aifix-4a.webp?v=102\" alt=\"RoarAiLookFixer: you set here for “Bring back the pores”\" width=\"1000\" height=\"625\" loading=\"lazy\" decoding=\"async\"><figcaption>You set</figcaption></figure><figure><img src=\"/img/t/aifix-4b.webp?v=102\" alt=\"Skin again\" width=\"1000\" height=\"625\" loading=\"lazy\" decoding=\"async\"><figcaption>Skin again</figcaption></figure></li><li><div class=\"th\"><h3>Soften the lights</h3><p>Halation is the red glow film has around a bright light.</p></div><figure><img src=\"/img/t/aifix-5a.webp?v=102\" alt=\"RoarAiLookFixer: you set here for “Soften the lights”\" width=\"1000\" height=\"625\" loading=\"lazy\" decoding=\"async\"><figcaption>You set</figcaption></figure><figure><img src=\"/img/t/aifix-5b.webp?v=102\" alt=\"The sign, without it and with it\" width=\"1000\" height=\"625\" loading=\"lazy\" decoding=\"async\"><figcaption>The sign, without it and with it</figcaption></figure></li><li><div class=\"th\"><h3>Compare</h3><p>Set View to Split Before After, look at both halves, then go back to Result.</p></div><figure><img src=\"/img/t/aifix-6a.webp?v=102\" alt=\"RoarAiLookFixer: you choose here for “Compare”\" width=\"1000\" height=\"625\" loading=\"lazy\" decoding=\"async\"><figcaption>You choose</figcaption></figure><figure><img src=\"/img/t/aifix-6b.webp?v=102\" alt=\"Left as it was, right as it is\" width=\"1000\" height=\"625\" loading=\"lazy\" decoding=\"async\"><figcaption>Left as it was, right as it is</figcaption></figure></li></ol></section>\n<section class=\"sh\"><div class=\"hd mid\"><h2>By hand, or with RoarAiLookFixer</h2></div><table class=\"swp\"><thead><tr><th>By hand</th><th></th><th>With RoarAiLookFixer</th></tr></thead><tbody><tr><td>Grain over the whole picture</td><th scope=\"row\">Skin like plastic</th><td>Pores, only where there is skin</td></tr><tr><td>Paint a mask and track it</td><th scope=\"row\">A close face</th><td>It finds the face</td></tr><tr><td>Glow, blur and a mask</td><th scope=\"row\">Lights with hard edges</th><td>Move Halation</td></tr><tr><td>Correct them one by one</td><th scope=\"row\">Colours too strong</th><td>Move Tame AI Saturation</td></tr><tr><td>Begin again on each one</td><th scope=\"row\">Many shots</th><td>Copy the effect</td></tr><tr><td>Undo and guess</td><th scope=\"row\">Too much?</th><td>Move Global Mix</td></tr></tbody></table><p class=\"tf\">The results are made by the plugin’s own code on one of our AI shots. The controls are drawn from the plugin’s names and values so that they read easily on a phone.</p></section>"; // tour:end
function aifixPage(v) {
  return `<div class="pg"><div class="pp"><div class="ban"><img class="art" src="/img/p/p-airemover.webp?v=58" alt="" fetchpriority="high" decoding="async"></div>
<header class="phd"><div><h1 class="w"><i>ROAR</i>AILOOKFIXER</h1><p>${AIFIX_ONE}</p><div class="ac">${v.act}<span class="pz">${v.price}<small>${v.small}</small></span></div></div></header>
<dl class="facts"><div><dt>Price</dt><dd><b>${v.price}</b><span>${v.small}</span></dd></div><div><dt>Version</dt><dd><b>1.8</b><span>first release</span></dd></div><div><dt>Kind</dt><dd><b>OFX</b><span>Plugins</span></dd></div><div><dt>Works on</dt><dd><b><em>Mac</em></b><span>For DaVinci Resolve Studio on Mac</span></dd></div><div><dt>Made by</dt><dd><b>★</b><span>The Mad Lions</span></dd></div></dl>
${AIFIX_TOUR}
<section class="sh ab"><div class="hd"><h2>AI video that feels filmed.</h2></div><ul class="u"><li><b>Skin</b>Pores that follow the face and catch the light of the shot, natural redness, less of the waxy AI sheen.</li><li><b>Film</b>Grain inside the picture and a gentle film softness, so the shot stops looking rendered.</li><li><b>Safe</b>A skin mask you can see, and one Global Mix for the whole effect.</li></ul></section>
<section class="sh" id="plans"><div class="hd"><h2>Get it</h2></div><article class="plan2"><div class="l"><p class="cost"><b>${v.price}</b><span>${v.small}</span></p>${v.act}<p class="fine">${v.free ? "From 21 May 2027: €" + AIFIX.price + " once, plus VAT where it applies." : "You pay here, through Paddle."}</p></div></article></section>
</div></div>`;
}
function aifix(rw, p, now) {
  const v = aifixView(now), lab = 'a[href="https://themadlions.com/lab/#airemover"]';
  const row = `<li class="row" data-p="aifix"><a class="go" href="/products/aifix/"><img class="ic " src="/img/p/p-airemover.webp?v=58" alt="" width="360" height="360" loading="lazy" decoding="async"><span class="tx"><span class="w"><i>ROAR</i>AILOOKFIXER</span><small>${AIFIX_ONE}</small></span></a><span class="cp"><a class="cap" href="/products/aifix/#plans" aria-label="RoarAiLookFixer 1.8, ${v.price}, ${v.small}">${v.cap}</a><small>${v.capSmall}</small></span></li>`;
  // two categories where it belongs without RoarFx Mask beside it: For AI, and Free for as long as it is free
  if (p === "/category/ai/" || (p === "/category/free/" && v.free)) rw.on('li.row[data-p="ref"]', { element(e) { e.after(row, { html: true }); } });
  // its tile on the first page, among the plugins
  if (p === "/") rw.on('li.til[data-p="zoom"]', { element(e) { e.after(`<li class="til" data-p="aifix"><a class="go" href="/products/aifix/"><span class="im"><img src="/img/h/aifix.webp?v=102" alt="" width="1280" height="720" loading="lazy" decoding="async"></span><span class="w"><i>ROAR</i>AILOOKFIXER</span><span class="wy">Real skin and real film, for AI video.</span></a><span class="cp"><a class="cap" href="/products/aifix/#plans" aria-label="RoarAiLookFixer, ${v.price}, ${v.small}">${v.cap}</a><small>${v.capSmall}</small></span></li>`, { html: true }); } });
  // its slide on the first page: no screen of it yet, so its photograph stands there
  if (p === "/") rw.on('li.sd[data-p="ref"]', { element(e) { e.after(`<li class="sd" data-p="aifix"><a class="sx" href="/products/aifix/" tabindex="-1" aria-hidden="true"><img class="su" src="/img/s/l-aifix.webp?v=102" srcset="/img/s/m-aifix.webp?v=102 900w, /img/s/l-aifix.webp?v=102 1600w" sizes="(max-width:1000px) 78vw, 900px" alt="" width="1600" height="1000" decoding="async" fetchpriority="low"></a><div class="cx"><a class="nm" href="/products/aifix/"><span class="w"><i>ROAR</i>AILOOKFIXER</span></a><span class="o">${AIFIX_ONE}</span><span class="cp"><a class="cap" href="/products/aifix/#plans" aria-label="RoarAiLookFixer, ${v.price}, ${v.small}">${v.cap}</a><small>${v.capSmall}</small></span></div></li>`, { html: true }); } });
  rw.on(lab, { element(e) { e.remove(); } })
    .on('.dd a[data-p="mask"], .ml a[data-p="mask"]', { element(e) { e.after(`<a href="/products/aifix/" data-p="aifix"><span class="w"><i>ROAR</i>AILOOKFIXER</span><small>${v.free ? "Free until 20 May" : "€" + AIFIX.price}</small></a>`, { html: true }); } })
    .on('#plugins article.pc[data-p="mask"]', { element(e) { if (!p.startsWith("/products/")) e.after(`<article data-p="aifix" class="pc"><a class="sh" href="/products/aifix/" aria-label="RoarAiLookFixer"><img src="/img/p/p-airemover.webp?v=58" alt="" width="1280" height="640"></a><div class="bd"><h3 class="w"><i>ROAR</i>AILOOKFIXER</h3><p>${AIFIX_ONE}</p><span class="pr">${v.price}<small>${v.small}</small></span><a class="pill g" href="/products/aifix/">Get RoarAiLookFixer</a><small class="on">Version 1.8, for DaVinci Resolve Studio on Mac</small></div></article>`, { html: true }); } })
    .on('li.row[data-p="mask"]', { element(e) { if (p !== "/") e.after(row, { html: true }); } })
    .on('a.ft2[data-p="mask"]', { element(e) { e.after(`<a class="ft2" data-p="aifix" href="/products/aifix/"><small>${v.free ? "Free, limited, until 20 May 2027" : "€" + AIFIX.price + " once"}</small><b class="w"><i>ROAR</i>AILOOKFIXER</b><span class="on2">${AIFIX_ONE}</span><span class="sc"><img class="art" src="/img/p/p-airemover.webp?v=58" alt="" loading="lazy" decoding="async"></span></a>`, { html: true }); } });
  if (p === "/products/aifix/") rw.on("main", { element(e) { e.setInnerContent(aifixPage(v), { html: true }); } })
    .on("title", { element(e) { e.setInnerContent("RoarAiLookFixer 1.8: Real Skin and Film Texture for AI Video in DaVinci Resolve"); } })
    .on('link[rel="canonical"], meta[property="og:url"]', { element(e) { e.setAttribute(e.tagName === "link" ? "href" : "content", "https://roarstars.com/products/aifix/"); } })
    .on('meta[name="description"], meta[property="og:description"], meta[name="twitter:description"]', { element(e) { e.setAttribute("content", "RoarAiLookFixer 1.8, an OpenFX plugin for DaVinci Resolve Studio on Mac: real skin and film texture for AI video. " + (v.free ? "Free until 20 May 2027." : "€" + AIFIX.price + " once, plus VAT.")); } })
    .on('meta[property="og:title"], meta[name="twitter:title"]', { element(e) { e.setAttribute("content", "RoarAiLookFixer 1.8 for DaVinci Resolve"); } })
    .on('script[type="application/ld+json"]', { element(e) { e.remove(); } });
  return rw;
}
function dress(res, set, look, p) {
  const products = set.products || {}, n = set.notice || {}, of = (e, a) => products[e.getAttribute(a)] || {};
  const rw = new HTMLRewriter()
    .on("[data-p]", { element(e) { if (of(e, "data-p").hidden) e.remove(); } })
    .on("[data-one]", { element(e) { const t = of(e, "data-one").one; if (t) e.setInnerContent(t); } })
    .on("[data-offer]", { element(e) { const t = of(e, "data-offer").offer; if (t) e.setInnerContent(t); } })
    .on("[data-act]", { element(e) { if (!of(e, "data-act").paused) return; if (e.hasAttribute("data-extra")) e.remove(); else e.replace('<span class="pill off">Not available right now</span>', { html: true }); } });
  if (look) rw.on("html", { element(e) { e.setAttribute("data-look", look); } })
    .on('meta[name="theme-color"]', { element(e) { if (look === "light") e.setAttribute("content", "#ffffff"); else if (look === "auto") { e.setAttribute("media", "(prefers-color-scheme: dark)"); e.before('<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">', { html: true }); } } });
  if (n.on && n.text) {
    const link = /^(https:\/\/|\/(?!\/))/.test(n.link || "") ? n.link : "";
    rw.on("main", { element(e) { e.prepend(`<div class="annc"><p>${link ? `<a href="${esc(link)}">${esc(n.text)}</a>` : esc(n.text)}</p></div>`, { html: true }); } });
  }
  aifix(rw, p || "/");
  return rw.transform(res);
}
// The panel: never in a frame, never in a search engine, talks only to the database.
const PANEL = { "cache-control": "no-store", "x-robots-tag": "noindex, nofollow", "x-frame-options": "DENY", "referrer-policy": "no-referrer",
  "content-security-policy": "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src https://naibamqexcqnqhbbqafa.supabase.co; base-uri 'none'; form-action 'self'; frame-ancestors 'none'" };
// what a visitor sees when the files cannot be fetched: not a 404, and the page tries again by itself
const BUSY = '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="refresh" content="3"><title>One moment · RoarStars</title><body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#0f0f0f;color:#f2f0ec;font:400 20px system-ui,sans-serif;text-align:center"><p>One moment, the page is on its way.</p></body></html>';
export default {
  async fetch(req, env, ctx) {
    try { return await serve(req, ctx); } catch (e) {
      console.error(String(e && e.stack || e));
      return new Response(req.method === "HEAD" ? null : BUSY, { status: 503, headers: { "content-type": TYPES.html, "cache-control": "no-store", "retry-after": "3" } });
    }
  }
};
async function serve(req, ctx) {
  const url = new URL(req.url);
  if (url.hostname === "www.roarstars.com" || (url.protocol === "http:" && url.hostname === "roarstars.com")) { url.hostname = "roarstars.com"; url.protocol = "https:"; return Response.redirect(url.toString(), 301); }
  if (req.method !== "GET" && req.method !== "HEAD") return new Response("Method not allowed", { status: 405 });
  let p; try { p = decodeURIComponent(url.pathname); } catch (e) { p = "/404.html"; }
  if (p.includes("..") || p.startsWith("/README") || p.startsWith("/_src") || p.startsWith("/themes/")) p = "/404.html";
  const moved = MOVED[p.replace(/\/$/, "")];
  if (moved) return Response.redirect(url.origin + moved + url.search, 301);
  const panel = p === "/admin/" || p.startsWith("/admin/");
  if (p === "/products/aifix") return Response.redirect(url.origin + "/products/aifix/" + url.search, 301);
  let key = p === "/products/aifix/" ? "/products/roarfx-zoom/index.html" : p.endsWith("/") ? p + "index.html" : p, set = {}, theme = "classic", asked = "", look = "", askedLook = "", guess = "", ahead = null;
  const page = ext(key) === "html" || !ext(key);
  if (page && !panel) {
    asked = [url.searchParams.get("theme"), cookie(req, "rs_theme")].find((t) => THEMES.includes(t)) || "";
    // the file is asked for together with the settings, for the theme that they said last
    guess = asked || known.theme || "store";
    if (guess !== "classic" && THEMES.includes(guess)) { ahead = get(`/themes/${guess}${key}`); ahead.catch(() => {}); } // a failure is met where the file is used
    set = await settings(ctx, cookie(req, "rs_fresh"));
    theme = asked || (THEMES.includes(set.theme) ? set.theme : "classic");
    askedLook = [url.searchParams.get("look"), cookie(req, "rs_look")].find((t) => LOOKS.includes(t)) || "";
    if (theme === "store") look = askedLook || (LOOKS.includes(set.products?._look) ? set.products._look : "dark");
  }
  const find = async (k) => (theme !== "classic" && await (ahead && theme === guess && k === key ? ahead : get(`/themes/${theme}${k}`))) || get(k);
  if (ahead && theme !== guess) ctx.waitUntil(ahead.then((x) => x && x.body && x.body.cancel()).catch(() => {}));
  let r = await find(key), status = 200;
  if (!r && !ext(p)) { const r2 = await get(p + "/index.html"); if (r2) return Response.redirect(url.origin + p + "/" + url.search, 301); }
  if (!r || p === "/404.html") { key = "/404.html"; r = r && p === key ? r : await find(key); status = 404; }
  const e = ext(key), html = e === "html";
  const h = new Headers({ "content-type": TYPES[e] || "application/octet-stream", "cache-control": html ? "no-cache" : "public, max-age=86400", "x-content-type-options": "nosniff", "referrer-policy": "strict-origin-when-cross-origin" });
  if (html) h.set("vary", "cookie");
  if (askedLook && url.searchParams.get("look") === askedLook) h.append("set-cookie", `rs_look=${askedLook}; Path=/; Secure; SameSite=Lax`);
  if (asked || askedLook) { h.set("x-robots-tag", "noindex"); h.set("cache-control", "private, no-store"); if (asked && url.searchParams.get("theme") === asked) h.append("set-cookie", `rs_theme=${asked}; Path=/; Secure; SameSite=Lax`); }
  if (panel) for (const [k, v] of Object.entries(PANEL)) h.set(k, v);
  if (e === "pkg") h.set("content-disposition", 'attachment; filename="' + key.split("/").pop() + '"');
  if (req.method === "HEAD") return new Response(null, { status, headers: h });
  const res = new Response(r.body, { status, headers: h });
  return html && !panel ? dress(res, set, look, p) : res;
}
