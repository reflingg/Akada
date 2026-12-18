// Service worker: makes the app work offline.
// Bump VERSION whenever you change files, so phones download the new version.
const VERSION = "v15";
const CACHE = `cbt-${VERSION}`;

const KATEX = "https://cdn.jsdelivr.net/npm/katex@0.16.11/dist";
const SUPABASE_JS = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@";
const FONT_HOSTS = ["https://fonts.googleapis.com", "https://fonts.gstatic.com"];
const PRECACHE = [
  "./",
  "./index.html",
  "./css/styles.css",
  "./js/app.js",
  "./data/courses.js",
  "./data/questions/sta111.js",
  "./data/notes/sta111.js",
  "./data/programmes.js",
  "./data/curriculum.js",
  "./js/auth.js",
  "./manifest.webmanifest",
  "./icons/mark.svg",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  `${KATEX}/katex.min.css`,
  `${KATEX}/katex.min.js`,
  `${KATEX}/contrib/auto-render.min.js`,
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Serve from cache straight away (fast + offline), and refresh the cache in the background.
self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  // Supabase's API calls (accounts) always go to the network; only its script file is cached.
  const cacheable = url.origin === location.origin || url.href.startsWith(KATEX) || url.href.startsWith(SUPABASE_JS) || FONT_HOSTS.includes(url.origin);
  if (!cacheable) return;

  event.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const cached = await cache.match(request, { ignoreSearch: request.mode === "navigate" });
      const network = fetch(request)
        .then((res) => {
          if (res.ok) cache.put(request, res.clone());
          return res;
        })
        .catch(() => (request.mode === "navigate" ? cache.match("./index.html") : undefined));
      return cached || network;
    })
  );
});
