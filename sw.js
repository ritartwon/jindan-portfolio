/*
 * Repeat-visit acceleration for the static portfolio.
 *
 * First loads are untouched. Once installed, same-origin GET responses are
 * served from Cache Storage immediately and refreshed in the background.
 * Range media is deliberately left to the browser's own media cache.
 */
const CACHE_NAME = "jindan-portfolio-shell-v1";
const PRECACHE = ["./", "./index.html"];
const MEDIA_EXT =
  /\.(?:mp4|webm|mov|m4v|mp3|m4a|ogg|wav|flac)(?:$|\?)/i;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        Promise.allSettled(
          PRECACHE.map((url) => cache.add(new Request(url, { cache: "reload" })))
        )
      )
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter(
              (key) => key.startsWith("jindan-portfolio-") && key !== CACHE_NAME
            )
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  let url;
  try {
    url = new URL(request.url);
  } catch (_) {
    return;
  }
  if (url.origin !== self.location.origin) return;
  if (request.headers.has("range")) return;
  if (MEDIA_EXT.test(url.pathname)) return;

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(request);
      const update = fetch(request)
        .then(async (response) => {
          if (response && response.status === 200 && response.type === "basic") {
            try {
              await cache.put(request, response.clone());
            } catch (_) {
              /* Storage quota or a non-cacheable response: keep the network copy. */
            }
          }
          return response;
        })
        .catch((error) => {
          if (cached) return cached;
          throw error;
        });

      if (cached) {
        // stale-while-revalidate: instant local response, quiet background update
        event.waitUntil(update.catch(() => undefined));
        return cached;
      }
      return update;
    })()
  );
});

/* The page reports the resources it actually loaded on its first visit. They
 * are usually still in the HTTP cache, so this warms Cache Storage at almost
 * no extra bandwidth and avoids a second slow download on the next visit. */
self.addEventListener("message", (event) => {
  const data = event.data;
  if (!data || data.type !== "WARM" || !Array.isArray(data.urls)) return;
  const scopeUrl = new URL(self.registration.scope);

  const warm = async (rawUrl) => {
    let url;
    try {
      url = new URL(rawUrl);
    } catch (_) {
      return;
    }
    if (url.origin !== scopeUrl.origin) return;
    if (!url.pathname.startsWith(scopeUrl.pathname)) return;
    if (MEDIA_EXT.test(url.pathname)) return;
    url.hash = "";

    const cache = await caches.open(CACHE_NAME);
    if (await cache.match(url.href)) return;
    try {
      const response = await fetch(url.href, { credentials: "same-origin" });
      if (response.status === 200 && response.type === "basic") {
        await cache.put(url.href, response);
      }
    } catch (_) {
      /* Warming is best-effort only. */
    }
  };

  event.waitUntil(
    Promise.allSettled(data.urls.slice(0, 160).map(warm))
  );
});
