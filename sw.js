const CACHE_NAME = "piano-rush-v3";

const FILES = [
  "./",
  "./index.html",
  "./manifest.json"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(FILES))
  );

  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key =>
            key.startsWith("piano-rush-") &&
            key !== CACHE_NAME
          )
          .map(key => caches.delete(key))
      )
    )
  );

  self.clients.claim();
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);

  if (
    request.method !== "GET" ||
    url.origin !== self.location.origin
  ) {
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);

    try {
      const fresh = await fetch(
        new Request(request, { cache: "no-store" })
      );

      if (fresh.ok) {
        await cache.put(request, fresh.clone());
      }

      return fresh;
    } catch (error) {
      const saved = await cache.match(request);

      if (saved) return saved;

      if (request.mode === "navigate") {
        return cache.match("./index.html");
      }

      throw error;
    }
  })());
});
