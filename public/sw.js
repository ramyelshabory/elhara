// Lets the installed game open and run without a connection.
const STORE = "hara-v2";
const KEEP = 320;
const FILES = /\.(?:js|css|glb|hdr|wasm|webp|png|jpe?g|svg|ico|woff2?|mp3|webmanifest|json)$/;

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) => Promise.all(names.filter((name) => name.startsWith("hara-") && name !== STORE).map((name) => caches.delete(name))))
      .then(() => self.clients.claim()),
  );
});

async function save(request, response) {
  if (!response.ok || response.type !== "basic") return;
  const store = await caches.open(STORE);
  await store.put(request, response);
  const keys = await store.keys();
  for (const old of keys.slice(0, Math.max(0, keys.length - KEEP))) await store.delete(old);
}

// The page itself: newest first, saved copy when there is no connection.
async function openPage(event) {
  try {
    const response = await fetch(event.request);
    event.waitUntil(save(event.request, response.clone()));
    return response;
  } catch (error) {
    const saved = await caches.match(event.request, { ignoreSearch: true });
    if (saved) return saved;
    throw error;
  }
}

// Built files carry a hash in their name, so a saved copy is always right.
// Models and pictures keep their names: use the saved copy, refresh it behind the scenes.
async function openFile(event, hashed) {
  const saved = await caches.match(event.request);
  if (saved && hashed) return saved;
  const fresh = fetch(event.request).then((response) => {
    event.waitUntil(save(event.request, response.clone()));
    return response;
  });
  if (!saved) return fresh;
  event.waitUntil(fresh.catch(() => undefined));
  return saved;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET" || request.headers.has("range")) return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  // Accounts and saved lines must never come from a saved copy.
  if (/\/(?:api|login|_serverFn|_server|__grok)(?:\/|$)/.test(url.pathname)) return;
  if (request.mode === "navigate") event.respondWith(openPage(event));
  else if (FILES.test(url.pathname)) event.respondWith(openFile(event, url.pathname.includes("/assets/")));
});
