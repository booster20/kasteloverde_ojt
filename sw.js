/* Offline helper. Pages and code always load fresh from the internet when online (so updates show right away);
   saved copies are used only when there's no connection. Photos are cached for speed. */
const V = "app-v1", OFFLINE = "offline.html";
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(c => c.addAll([OFFLINE])).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin) return;            // bookings, payments and the API always go straight to the server
  if (/\.(png|jpe?g|webp|gif|svg|ico|woff2?)$/i.test(u.pathname)) {          // images & fonts: cached, refreshed in the background
    e.respondWith(caches.open(V).then(c => c.match(r).then(hit => { const net = fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; }).catch(() => hit); return hit || net; })));
    return;
  }
  e.respondWith(fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); } return res; })
    .catch(() => caches.match(r).then(hit => hit || (r.mode === "navigate" ? caches.match(OFFLINE) : Response.error()))));
});
