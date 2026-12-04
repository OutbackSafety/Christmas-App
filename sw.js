// Offline cache for the app shell. Bump VERSION whenever files change.
const VERSION = "roo-v6";
const SHELL = ["./", "./index.html", "./config.js", "./manifest.webmanifest", "./hero.jpg", "./hero-small.jpg", "./icon-192.png", "./icon-512.png",
  "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js",
  "https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,500;0,9..144,700;1,9..144,500&family=Nunito:wght@400;600;700;800&display=swap"];
self.addEventListener("install", e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.hostname.endsWith("supabase.co")) return; // data always goes to the network
  const isShell = u.origin === location.origin && (u.pathname.endsWith("/") || /\.(html|js|webmanifest)$/.test(u.pathname));
  if (isShell) {
    // App files: network first (so uploads to GitHub reach every phone), cached copy when offline.
    e.respondWith(fetch(e.request.url, { cache: "no-store" }).then(res => { if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); } return res; })
      .catch(() => caches.match(e.request).then(hit => hit || caches.match("./index.html"))));
    return;
  }
  // Images, fonts, libraries: cache first.
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
    if (res.ok && (u.origin === location.origin || u.hostname.includes("gstatic") || u.hostname.includes("googleapis") || u.hostname.includes("jsdelivr"))) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); }
    return res;
  })));
});
