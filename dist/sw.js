const CACHE_NAME = "wow-weekly-precache-v1-c7ecc89948";
const PRECACHE_URLS = [
  "/",
  "/apple-touch-icon.png",
  "/assets/archivo-black-latin-400-normal-BTVu2TQR.woff2",
  "/assets/archivo-black-latin-400-normal-HW9MwEcM.woff",
  "/assets/archivo-black-latin-ext-400-normal--j5WRK12.woff",
  "/assets/archivo-black-latin-ext-400-normal-DQAASfvW.woff2",
  "/assets/bangers-latin-400-normal-BAEm-Pv0.woff",
  "/assets/bangers-latin-400-normal-DeHY8Ncq.woff2",
  "/assets/bangers-latin-ext-400-normal-7BLmjjiv.woff2",
  "/assets/bangers-latin-ext-400-normal-CzVt_Cgx.woff",
  "/assets/bangers-vietnamese-400-normal-BbvBhFjQ.woff2",
  "/assets/bangers-vietnamese-400-normal-Ll9rymNv.woff",
  "/assets/index-BzVCjbtb.css",
  "/assets/index-CPV_7rmS.js",
  "/assets/libre-baskerville-latin-400-italic-DvfstiAl.woff",
  "/assets/libre-baskerville-latin-400-italic-Dx5Rrf3o.woff2",
  "/assets/libre-baskerville-latin-400-normal-BTm3cn9P.woff",
  "/assets/libre-baskerville-latin-400-normal-C42RasBZ.woff2",
  "/assets/libre-baskerville-latin-700-normal-CLGq6Yj4.woff2",
  "/assets/libre-baskerville-latin-700-normal-D1DCMXWx.woff",
  "/assets/libre-baskerville-latin-ext-400-italic-BgvGgHFw.woff2",
  "/assets/libre-baskerville-latin-ext-400-italic-DZExQWkT.woff",
  "/assets/libre-baskerville-latin-ext-400-normal-BWURas-n.woff",
  "/assets/libre-baskerville-latin-ext-400-normal-DehDhP4C.woff2",
  "/assets/libre-baskerville-latin-ext-700-normal-CL-pJSzx.woff",
  "/assets/libre-baskerville-latin-ext-700-normal-URU-TBJY.woff2",
  "/assets/space-mono-latin-400-normal-Rg4St2Dn.woff2",
  "/assets/space-mono-latin-400-normal-_3DlpgIW.woff",
  "/assets/space-mono-latin-700-normal-D7A851RN.woff",
  "/assets/space-mono-latin-700-normal-mWgeinG7.woff2",
  "/assets/space-mono-latin-ext-400-normal-D4cJI_B-.woff",
  "/assets/space-mono-latin-ext-400-normal-DTLbW2xa.woff2",
  "/assets/space-mono-latin-ext-700-normal-B2s3bDs2.woff2",
  "/assets/space-mono-latin-ext-700-normal-B_E7P90g.woff",
  "/assets/space-mono-vietnamese-400-normal-B0PMp_xB.woff",
  "/assets/space-mono-vietnamese-400-normal-BNOj0Qhp.woff2",
  "/assets/space-mono-vietnamese-700-normal-D-KrLuLr.woff",
  "/assets/space-mono-vietnamese-700-normal-DWQgDHuA.woff2",
  "/favicon.svg",
  "/icon-192.png",
  "/icon-512.png",
  "/icon-maskable-512.png",
  "/index.html",
  "/manifest.webmanifest",
  "/og.jpg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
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
            .filter((key) => key.startsWith("wow-weekly-precache-v1-") && key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put("/index.html", clone));
          return response;
        })
        .catch(() => caches.match("/index.html", { ignoreVary: true }))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request, { ignoreVary: true }).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((response) => {
        if (response && response.status === 200) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      });
    })
  );
});
