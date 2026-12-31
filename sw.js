// Xayrullo Coin — yengil Service Worker (faqat o'rnatish va oflayn zaxira uchun).
// /api/ so'rovlari, POST va boshqa saytlarga so'rovlar UMUMAN ushlanmaydi — to'g'ridan-to'g'ri serverga ketadi.
const CACHE = "xc-shell-v12"; // o'yin yoki sahifa yangilanganda raqamni oshiring
const SHELL = ["/", "/manifest.json", "/icons/icon2-192.png", "/icons/icon2-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return;
  if (url.pathname.startsWith("/drive/assets/radio/")) return; // radio oqimi: keshga yozilmaydi
  // /drive/ o'yini: avval internetdan (yangi versiya darhol ko'rinadi), bo'lmasa — o'z saqlangan nusxasi
  if (url.pathname.startsWith("/drive") || url.pathname.startsWith("/assets/ui/")) {
    const key = url.pathname.replace(/^\/drive(\/index\.html)?$/, "/drive/") + (req.mode === "navigate" ? "" : url.search);
    e.respondWith(
      fetch(req).then((r) => { if (r.status === 200) { const cp = r.clone(); caches.open(CACHE).then((c) => c.put(key, cp)).catch(() => {}); } return r; })
        .catch(() => caches.match(key).then((r) => r || new Response("Internet yo'q", { status: 503, headers: { "content-type": "text/plain; charset=utf-8" } })))
    );
    return;
  }
  // Sahifa: avval internetdan (har doim eng yangi versiya), internet bo'lmasa — saqlangan nusxa
  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req).then((r) => { const cp = r.clone(); caches.open(CACHE).then((c) => c.put("/", cp)).catch(() => {}); return r; })
        .catch(() => caches.match("/").then((r) => r || new Response("Internet yo'q", { status: 503, headers: { "content-type": "text/plain; charset=utf-8" } })))
    );
    return;
  }
  // Ikonkalar va manifest: keshdan, bo'lmasa internetdan
  if (url.pathname.startsWith("/icons/") || url.pathname === "/manifest.json") {
    e.respondWith(caches.match(req).then((r) => r || fetch(req)));
  }
});
