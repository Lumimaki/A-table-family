const CACHE_NAME = "a-table-v17";
const CORE_ASSETS = ["./", "./index.html", "./style.css?v=16", "./app.js?v=13", "./recipes.json", "./manifest.json", "./icons/icon.svg", "./icons/icon-512.png", "./images/fridge/lake-sunset.jpg", "./images/fridge/winter-lake.jpg", "./images/fridge/sunset-dock.jpg"];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  // Refresh the homepage online, keeping a fallback for installed offline use.
  if (event.request.mode === "navigate" && ["./", "./index.html"].some(path =>
    url.pathname === new URL(path, self.registration.scope).pathname
  )) {
    event.respondWith(fetch(event.request, {cache: "no-cache"}).catch(() => caches.match("./index.html")));
    return;
  }
  event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request).then(response => {
    if (response.ok && url.origin === self.location.origin) {
      const copy = response.clone();
      caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
    }
    return response;
  })));
});
