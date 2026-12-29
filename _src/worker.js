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
async function get(path) {
  const r = await fetch(BASE + path, { cf: { cacheTtl: 86400, cacheEverything: true } });
  return r.ok ? r : null;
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
function dress(res, set, look) {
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
  return rw.transform(res);
}
// The panel: never in a frame, never in a search engine, talks only to the database.
const PANEL = { "cache-control": "no-store", "x-robots-tag": "noindex, nofollow", "x-frame-options": "DENY", "referrer-policy": "no-referrer",
  "content-security-policy": "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src https://naibamqexcqnqhbbqafa.supabase.co; base-uri 'none'; form-action 'self'; frame-ancestors 'none'" };
export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    if (url.hostname === "www.roarstars.com" || (url.protocol === "http:" && url.hostname === "roarstars.com")) { url.hostname = "roarstars.com"; url.protocol = "https:"; return Response.redirect(url.toString(), 301); }
    if (req.method !== "GET" && req.method !== "HEAD") return new Response("Method not allowed", { status: 405 });
    let p; try { p = decodeURIComponent(url.pathname); } catch (e) { p = "/404.html"; }
    if (p.includes("..") || p.startsWith("/README") || p.startsWith("/_src") || p.startsWith("/themes/")) p = "/404.html";
    const moved = MOVED[p.replace(/\/$/, "")];
    if (moved) return Response.redirect(url.origin + moved + url.search, 301);
    const panel = p === "/admin/" || p.startsWith("/admin/");
    let key = p.endsWith("/") ? p + "index.html" : p, set = {}, theme = "classic", asked = "", look = "", askedLook = "", guess = "", ahead = null;
    const page = ext(key) === "html" || !ext(key);
    if (page && !panel) {
      asked = [url.searchParams.get("theme"), cookie(req, "rs_theme")].find((t) => THEMES.includes(t)) || "";
      // the file is asked for together with the settings, for the theme that they said last
      guess = asked || known.theme || "store";
      if (guess !== "classic" && THEMES.includes(guess)) ahead = get(`/themes/${guess}${key}`).catch(() => null);
      set = await settings(ctx, cookie(req, "rs_fresh"));
      theme = asked || (THEMES.includes(set.theme) ? set.theme : "classic");
      askedLook = [url.searchParams.get("look"), cookie(req, "rs_look")].find((t) => LOOKS.includes(t)) || "";
      if (theme === "store") look = askedLook || (LOOKS.includes(set.products?._look) ? set.products._look : "dark");
    }
    const find = async (k) => (theme !== "classic" && await (ahead && theme === guess && k === key ? ahead : get(`/themes/${theme}${k}`))) || get(k);
    if (ahead && theme !== guess) ctx.waitUntil(ahead.then((x) => x && x.body && x.body.cancel()));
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
    return html && !panel ? dress(res, set, look) : res;
  }
};
