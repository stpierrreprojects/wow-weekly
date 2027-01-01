import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const distDir = path.resolve("dist");

function walk(dir, base = "") {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const rel = path.posix.join(base, entry.name);
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walk(full, rel));
    } else if (entry.name !== "sw.js") {
      files.push("/" + rel);
    }
  }
  return files;
}

const assets = walk(distDir).sort();
if (!assets.includes("/")) {
  assets.unshift("/");
}

const hash = crypto
  .createHash("sha256")
  .update(
    assets
      .filter((a) => a !== "/")
      .map((a) => fs.readFileSync(path.join(distDir, a.slice(1))))
      .reduce((acc, buf) => Buffer.concat([acc, buf]), Buffer.alloc(0))
  )
  .digest("hex")
  .slice(0, 10);

const cacheName = `wow-weekly-precache-v2-1-${hash}`;

const swSource = `const CACHE_NAME = ${JSON.stringify(cacheName)};
const PRECACHE_URLS = ${JSON.stringify(assets, null, 2)};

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
            .filter((key) => key.startsWith("wow-weekly-precache-") && key !== CACHE_NAME)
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
        .catch(async () => {
            // Cloudflare redirects /index.html to /. Serve a non-redirected
            // response because browsers reject redirected responses for navigation.
            const cache = await caches.open(CACHE_NAME);
            const cached =
              (await cache.match("/index.html", { ignoreVary: true })) ||
              (await cache.match("/", { ignoreVary: true }));
            if (!cached) return Response.error();
            if (cached.redirected) {
              return new Response(await cached.blob(), {
                status: cached.status,
                statusText: cached.statusText,
                headers: cached.headers,
              });
            }
            return cached;
          })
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
`;

fs.writeFileSync(path.join(distDir, "sw.js"), swSource, "utf8");
console.log(`Generated ${cacheName} with ${assets.length} precached URLs.`);
