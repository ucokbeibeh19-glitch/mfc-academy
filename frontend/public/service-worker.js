const CACHE_PREFIX = "mfc-academy-pwa-";
const CACHE_NAME = `${CACHE_PREFIX}v1`;
const APP_SHELL = new URL("./", self.registration.scope).href;
const CORE_ASSETS = [
  APP_SHELL,
  new URL("manifest.webmanifest", self.registration.scope).href,
  new URL("icons/icon-192.png", self.registration.scope).href,
  new URL("icons/icon-512.png", self.registration.scope).href,
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(async (cache) => {
        await cache.addAll(CORE_ASSETS);
        const appShell = await cache.match(APP_SHELL);
        if (!appShell) throw new Error("The app shell was not cached.");

        const html = await appShell.text();
        const assetUrls = Array.from(
          html.matchAll(/(?:src|href)=["']([^"']+\.(?:js|css))(?:\?[^"']*)?["']/g),
          ([, path]) => new URL(path, APP_SHELL).href,
        ).filter((url, index, urls) =>
          new URL(url).origin === self.location.origin && urls.indexOf(url) === index,
        );
        await cache.addAll(assetUrls);
      })
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
          .map((key) => caches.delete(key)),
      ))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const requestUrl = new URL(request.url);
  if (request.method !== "GET" || requestUrl.origin !== self.location.origin)
    return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);

    if (request.mode === "navigate") {
      try {
        const response = await fetch(request);
        if (response.ok) {
          await cache.put(request, response.clone());
          await cache.put(APP_SHELL, response.clone());
        }
        return response;
      } catch (error) {
        const cached = await cache.match(request) || await cache.match(APP_SHELL);
        if (cached) return cached;
        throw error;
      }
    }

    const cached = await cache.match(request);
    if (cached) return cached;

    const response = await fetch(request);
    if (response.ok && response.type === "basic")
      await cache.put(request, response.clone());
    return response;
  })());
});
