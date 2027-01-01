// Keeps the last version of the game on the phone, so it opens without a connection.
// The page always comes from the network when there is one, so nobody stays on an old version.
const PAGE = "kefah-page";
const SOUNDS = "kefah-radio";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

const keep = async (store, key, answer) => {
  const copy = answer.clone();
  const box = await caches.open(store);
  await box.put(key, copy);
};

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  const home = new URL("./", self.location.href).href;
  const game = url.origin + url.pathname === home || url.pathname.endsWith("/index.html");
  if (game) {
    event.respondWith(
      fetch(request)
        .then((answer) => {
          if (answer.ok) event.waitUntil(keep(PAGE, home, answer).catch(() => undefined));
          return answer;
        })
        .catch(async () => (await caches.match(home)) ?? Response.error()),
    );
  } else if (url.pathname.includes("/radio/")) {
    event.respondWith(
      caches.match(request).then(
        (have) =>
          have ??
          fetch(request).then((answer) => {
            if (answer.ok) event.waitUntil(keep(SOUNDS, request, answer).catch(() => undefined));
            return answer;
          }),
      ),
    );
  }
});
