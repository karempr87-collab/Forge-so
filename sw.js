const CACHE_PREFIX = "forge-pwa-";
const CACHE_VERSION = "v3"; // Bump when releasing a new precached asset set.
const STATIC_CACHE = CACHE_PREFIX + "static-" + CACHE_VERSION;
const PAGE_CACHE = CACHE_PREFIX + "pages-" + CACHE_VERSION;
const DATA_CACHE = CACHE_PREFIX + "public-data-" + CACHE_VERSION;
const CURRENT_CACHES = [STATIC_CACHE, PAGE_CACHE, DATA_CACHE];
const PRECACHE_URLS = [
  "/index.html",
  "/admin.html",
  "/manifest.json",
  "/offline.html",
  "/assets/style.css",
  "/assets/common.js",
  "/assets/firebase.js",
  "/assets/store.js",
  "/assets/admin.js",
  "/assets/pwa.js",
  "/assets/logo-64.png",
  "/assets/logo-180.png",
  "/assets/logo-512.png",
  "/assets/pwa-192.png",
  "/assets/pwa-maskable-512.png",
  "/assets/shortcut-search.svg",
  "/assets/shortcut-games.svg",
  "/assets/shortcut-popular.svg"
];

self.addEventListener("install", event => {
  event.waitUntil(Promise.all([
    caches.open(STATIC_CACHE).then(cache => cache.addAll(PRECACHE_URLS)),
    self.skipWaiting()
  ]));
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys
        .filter(key => key.startsWith(CACHE_PREFIX) && !CURRENT_CACHES.includes(key))
        .map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", event => {
  if (event.data?.type === "SKIP_WAITING") event.waitUntil(self.skipWaiting());
});

function isStaticAsset(request, url) {
  if (url.origin === self.location.origin) {
    return request.destination === "script" || request.destination === "style"
      || request.destination === "image" || request.destination === "font"
      || /\.(?:css|js|mjs|png|jpe?g|svg|webp|woff2?|ttf|otf)$/i.test(url.pathname)
      || url.pathname === "/manifest.json";
  }
  return url.hostname === "fonts.googleapis.com"
    || url.hostname === "fonts.gstatic.com"
    || (url.hostname === "www.gstatic.com" && url.pathname.includes("/firebasejs/"));
}

async function cacheFirst(request) {
  const cache = await caches.open(STATIC_CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok || response.type === "opaque") {
    await cache.put(request, response.clone()).catch(error => console.warn("Static cache write failed", error));
  }
  return response;
}

async function networkFirstPage(request) {
  const cache = await caches.open(PAGE_CACHE);
  const cached = () => cache.match(request);
  try {
    const response = await fetch(request);
    if (response.ok) {
      await cache.put(request, response.clone()).catch(error => console.warn("Page cache write failed", error));
    }
    if (response.status >= 500) return (await cached()) || response;
    return response;
  } catch {
    const page = await cached();
    if (page) return page;
    if (new URL(request.url).pathname === "/") {
      const staticHome = await caches.open(STATIC_CACHE).then(staticCache => staticCache.match("/index.html"));
      if (staticHome) return staticHome;
    }
    return (await caches.match("/offline.html"))
      || new Response("Offline", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  }
}

async function isPublicFirestoreRead(request, url) {
  if (url.hostname !== "firestore.googleapis.com") return false;
  if (request.method === "GET") {
    return /\/documents\/(?:apps|downloads)\/[^/]+$/.test(url.pathname);
  }
  if (request.method !== "POST" || !url.pathname.endsWith("/documents:runQuery")) return false;
  const body = await request.clone().text();
  if (/"collectionId"\s*:\s*"downloads"/.test(body)) return true;
  return /"collectionId"\s*:\s*"apps"/.test(body)
    && /"fieldPath"\s*:\s*"hidden"[\s\S]*?"booleanValue"\s*:\s*false/.test(body);
}

async function firestoreCacheKey(request) {
  if (request.method === "GET") return new Request(request.url);
  const body = await request.clone().arrayBuffer();
  const digest = await crypto.subtle.digest("SHA-256", body);
  const hash = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
  const url = new URL(request.url);
  url.searchParams.set("__forge_cache", hash);
  return new Request(url.href);
}

async function networkFirstData(request) {
  const cache = await caches.open(DATA_CACHE);
  const key = await firestoreCacheKey(request);
  try {
    const response = await fetch(request);
    if (response.ok) {
      const appDocument = request.method === "GET"
        && new URL(request.url).pathname.includes("/documents/apps/");
      if (!appDocument || (await response.clone().json()).fields?.hidden?.booleanValue === false) {
        await cache.put(key, response.clone()).catch(error => console.warn("Firestore cache write failed", error));
      }
    }
    if (response.status >= 500) return (await cache.match(key)) || response;
    return response;
  } catch {
    return (await cache.match(key))
      || new Response(JSON.stringify({ error: "Offline; no cached public data is available." }), {
        status: 503,
        headers: { "Content-Type": "application/json; charset=utf-8" }
      });
  }
}

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET" && request.method !== "POST") return;
  const url = new URL(request.url);

  if (request.mode === "navigate" && url.origin === self.location.origin) {
    if (url.pathname === "/index.html" || url.pathname === "/admin.html") {
      event.respondWith(cacheFirst(request));
      return;
    }
    event.respondWith(networkFirstPage(request));
    return;
  }

  if (isStaticAsset(request, url)) {
    event.respondWith(cacheFirst(request));
    return;
  }

  if (url.hostname === "firestore.googleapis.com") {
    event.respondWith(isPublicFirestoreRead(request, url)
      .then(isPublic => isPublic ? networkFirstData(request) : fetch(request)));
  }
});
