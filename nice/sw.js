/* Wanted Nice People, the app: works with no signal. Change VERSION whenever a file in /nice/ changes. */
const VERSION = "nice-2026-12-30-1";
const FILES = ["./", "app.css", "app.js", "ideas.js", "card.js", "manifest.webmanifest", "display.woff2", "body.woff2", "friday-reminder.ics", "img/actually-rings-people.webp", "img/all-ears.webp", "img/bringer-of-brews.webp", "img/captain-bin-day.webp", "img/compliment-slinger.webp", "img/hello-hooligan.webp", "img/icon-192.png", "img/licensed-hugger.webp", "img/logo-on-orange.svg", "img/logo.svg", "img/morning.webp", "img/nap-activist.webp", "img/night.webp", "img/part-time-world-saver.webp", "img/recovering-ghoster.webp", "img/sharer-of-the-last-biscuit.webp", "img/undercover-nice-person.webp", "img/wanted-nice-people.webp"];
self.addEventListener("install", (e) => e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith("nice-") && n !== VERSION).map((n) => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  if (e.request.mode === "navigate") {
    e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const c = r.clone(); caches.open(VERSION).then((x) => x.put("./", c)); } return r; }).catch(() => caches.match("./")));
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((r) => r || fetch(e.request)));
});
