const CACHE_NAME = "hike-aid-shell-v14";
const SHELL_ASSETS = [
  "./",
  "./index.html",
  "./gear.html",
  "./manifest.json",
  "./icon.svg",
  "./data/peaks.js",
  "./data/peaks.json",
  "./data/gear.js",
  "./data/gear.json"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(SHELL_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // Only handle same-origin http(s) requests; let NWS API & external CDNs go straight to network
  if (!url.protocol.startsWith("http") || url.origin !== self.location.origin) {
    return;
  }

  const isDailyData = /\/data\/peaks\.(js|json)$/.test(url.pathname);
  if (req.mode === "navigate" || url.pathname.endsWith(".html") || isDailyData) {
    event.respondWith(
      fetch(req)
        .then(res => {
          if (res && res.status === 200 && res.type === "basic") {
            const copy = res.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req, { ignoreSearch: true }).then(m => m || (req.mode === "navigate" ? caches.match("./index.html") : undefined)))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then(cached => {
      const netFetch = fetch(req).then(res => {
        if (res && res.status === 200 && res.type === "basic") {
          const copy = res.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(req, copy));
        }
        return res;
      }).catch(() => cached);
      return cached || netFetch;
    })
  );
});
