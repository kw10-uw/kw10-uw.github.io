/* Offline support. App files: network first (so new paths show up), saved copy when offline or slow.
   Progress is NOT stored here; it lives in localStorage and survives updates. */
const APP = "thumbwise-app-v1";
const SHELL = ["./", "library.json", "feed.json", "manifest.webmanifest", "icons/icon-192.png",
  "fonts/anton-latin-400-normal.woff2", "fonts/anton-latin-ext-400-normal.woff2", "fonts/caprasimo-latin-400-normal.woff2", "fonts/caprasimo-latin-ext-400-normal.woff2", "fonts/fraunces-latin-ext-opsz-normal.woff2", "fonts/fraunces-latin-ext-wght-italic.woff2", "fonts/fraunces-latin-opsz-normal.woff2", "fonts/fraunces-latin-wght-italic.woff2"];

self.addEventListener("install", e => e.waitUntil((async () => {
  const c = await caches.open(APP);
  await c.addAll(SHELL.map(u => new Request(u, {cache: "reload"})));
  const lib = await (await c.match("library.json")).json();
  await Promise.allSettled(lib.paths.flatMap(p => [c.add("paths/" + encodeURIComponent(p.id) + ".json"), ...(p.flag ? [c.add("flags/" + p.flag + ".svg")] : [])]));
  // The simulations of the Science world.
  await Promise.allSettled(["science.js", "sims/text.json", "links.js", "games.js", "look.js"].map(u => c.add(u)));
  // The paintings on the question cards, so Home is whole offline from the start.
  const feed = await (await c.match("feed.json")).json();
  await Promise.allSettled([...new Set(feed.filter(q => q.img).map(q => "paintings/" + q.img))].map(u => c.add(u)));
  await self.skipWaiting();
})()));

self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith("thumbwise-") && k !== APP) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET") return;
  if (u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  e.respondWith(appFile(e, r));
});

async function appFile(e, r) {
  const c = await caches.open(APP);
  const key = r.mode === "navigate" ? "./" : r;
  // The host lets browsers reuse files for 10 minutes, so always ask it whether they changed.
  const fresh = r.cache === "reload";
  const net = fetch(r.url, {cache: fresh ? "reload" : "no-cache", credentials: "same-origin"}).then(async res => { if (res.ok) await c.put(key, res.clone()); return res; });
  e.waitUntil(net.catch(() => {}));
  if (fresh) return net; // update checks must never get a saved copy
  const saved = await c.match(key, {ignoreSearch: true});
  if (!saved) return net;
  const slow = new Promise(done => setTimeout(done, 2500, saved));
  return Promise.race([net.then(res => res.ok ? res : saved, () => saved), slow]);
}
