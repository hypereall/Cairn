const CACHE_NAME = "cairn-shell-v26";
const SHELL_ASSETS = [
  "./",
  "./index.html",
  "./gear.html",
  "./fish.html",
  "./styles.css",
  "./manifest.json",
  "./favicon.ico",
  "./icon.svg",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png",
  "./apple-touch-icon-180.png",
  "./riffle-favicon.ico",
  "./riffle-icon.svg",
  "./riffle-icon-192.png",
  "./riffle-icon-512.png",
  "./riffle-apple-touch-icon-180.png",
  "./data/peaks.js",
  "./data/peaks.json",
  "./data/gear.js",
  "./data/gear.json",
  "./data/waters.js",
  "./data/waters.json"
];

function canonicalCacheKey(req) {
  const u = new URL(req.url);
  return u.origin + u.pathname;
}

function safeCachePut(key, res) {
  if (!res || res.status !== 200 || res.type !== "basic") return;
  const copy = res.clone();
  caches.open(CACHE_NAME).then(cache => cache.put(key, copy)).catch(() => {});
}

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

  // Only handle same-origin http(s) requests; let NWS API go straight to network
  if (!url.protocol.startsWith("http") || url.origin !== self.location.origin) {
    return;
  }

  const key = canonicalCacheKey(req);
  const isDailyData = /\/data\/(peaks|waters|gear)\.(js|json)$/.test(url.pathname);
  if (req.mode === "navigate" || url.pathname.endsWith(".html") || isDailyData) {
    event.respondWith(
      fetch(req)
        .then(res => {
          safeCachePut(key, res);
          return res;
        })
        .catch(() => caches.match(key, { ignoreSearch: true }).then(m => m || (req.mode === "navigate" ? caches.match("./index.html", { ignoreSearch: true }) : undefined)))
    );
    return;
  }

  event.respondWith(
    caches.match(key, { ignoreSearch: true }).then(cached => {
      const netFetch = fetch(req).then(res => {
        safeCachePut(key, res);
        return res;
      }).catch(() => cached);
      return cached || netFetch;
    })
  );
});
