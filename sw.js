/* The Com'mon People app (Dec 2026).
   Pages: fresh from the web when there's signal, a saved copy when there isn't.
   Pictures, styles and scripts: saved copy first, refreshed in the background.
   Only this site is touched. Sign-ups, Savri and our tools always go straight to the web. */
const VERSION = "cp-app-2026-12-26-app-colours-2";
const CORE = VERSION + "-core", PAGES = VERSION + "-pages", ASSETS = VERSION + "-assets";
const CORE_FILES = ["/offline", "/cp2.css?v=20261224y", "/img/tcp-logo.svg", "/img/tcp-logo-reversed.svg", "/img/app-icon-192.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CORE).then((c) => c.addAll(CORE_FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("cp-app-") && !k.startsWith(VERSION)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

async function trim(name, max) {
  const c = await caches.open(name), keys = await c.keys();
  for (let i = 0; i < keys.length - max; i++) await c.delete(keys[i]);
}

function pageKey(url) { const u = new URL(url); u.search = ""; u.hash = ""; return u.href; }

self.addEventListener("fetch", (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return;
  if (url.pathname === "/sw.js") return;

  if (req.mode === "navigate") {
    e.respondWith((async () => {
      try {
        const res = await fetch(req);
        if (res.ok && res.type === "basic" && !res.redirected) {
          const c = await caches.open(PAGES);
          await c.put(pageKey(req.url), res.clone());
          trim(PAGES, 60);
        }
        return res;
      } catch (err) {
        const saved = await caches.match(pageKey(req.url));
        return saved || caches.match("/offline");
      }
    })());
    return;
  }

  if (/\.(css|js|png|jpe?g|webp|svg|gif|woff2?)$/i.test(url.pathname)) {
    e.respondWith((async () => {
      const saved = await caches.match(req);
      const fresh = fetch(req).then(async (res) => {
        if (res.ok && res.type === "basic") {
          const c = await caches.open(ASSETS);
          await c.put(req, res.clone());
          trim(ASSETS, 200);
        }
        return res;
      }).catch(() => saved);
      return saved || fresh;
    })());
  }
});
