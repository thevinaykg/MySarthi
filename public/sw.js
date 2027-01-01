/* MySarthi service worker: offline basics.
 * - Only handles same-origin GET requests. Cross-origin traffic (Kokoro model on huggingface.co / jsdelivr,
 *   cached by transformers.js in its own Cache API store) is never touched, so voice caching is unaffected.
 * - Hashed /_next/static assets and icons: cache-first. Pages: network-first with cached / offline fallback.
 */
const VERSION = "v2";
const STATIC = `mysarthi-static-${VERSION}`;
const PAGES = `mysarthi-pages-${VERSION}`;
const PRECACHE = ["/", "/explore", "/saved", "/krishna", "/play", "/offline", "/icons/icon-192.png", "/icons/icon.svg"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(PAGES).then((c) => Promise.allSettled(PRECACHE.map((u) => c.add(u)))).then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("mysarthi-") && k !== STATIC && k !== PAGES).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return;
  if (req.headers.has("range")) return; // audio/video range requests

  const isStatic = url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/") || url.pathname.startsWith("/splash/") || url.pathname.startsWith("/krishna/");
  if (isStatic) {
    event.respondWith(
      caches.open(STATIC).then(async (cache) => {
        const hit = await cache.match(req);
        if (hit) return hit;
        const res = await fetch(req);
        if (res.ok) cache.put(req, res.clone());
        return res;
      }),
    );
    return;
  }

  // Navigations and RSC/data requests: network first, fall back to cache, then the offline page.
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok && res.type === "basic") {
          const copy = res.clone();
          caches.open(PAGES).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(async () => {
        const cached = await caches.match(req, { ignoreSearch: req.mode === "navigate" });
        if (cached) return cached;
        if (req.mode === "navigate") return (await caches.match("/offline")) || Response.error();
        return Response.error();
      }),
  );
});
