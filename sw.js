/* Ficha de pré-regulação de AVC — HRN · © 2026 Espártaco Moraes Lima Ribeiro. Todos os direitos reservados.
   Service worker: guarda a ficha no aparelho para funcionar sem internet. */
const VERSAO = "pre-reg-avc-hrn-3.0.1";
const ARQUIVOS = ["./", "./index.html", "./manifest.webmanifest",
  "./icon-192.png", "./icon-512.png", "./maskable-192.png", "./maskable-512.png",
  "./apple-touch-icon.png", "./favicon-48.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO && k !== VERSAO + "-fontes" && k.startsWith("pre-reg-avc-hrn")).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  // Página: tenta a rede (para receber atualizações) e usa a cópia guardada se não houver internet.
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).then(r => { const cp = r.clone(); caches.open(VERSAO).then(c => c.put("./index.html", cp)); return r; })
      .catch(() => caches.match("./index.html", {ignoreSearch: true}).then(r => r || caches.match("./"))));
    return;
  }
  // Fontes do Google: guardadas após o primeiro uso.
  if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
    e.respondWith(caches.open(VERSAO + "-fontes").then(c => c.match(req).then(h => h || fetch(req).then(r => { c.put(req, r.clone()); return r; }).catch(() => h))));
    return;
  }
  if (url.origin === self.location.origin) {
    e.respondWith(caches.match(req, {ignoreSearch: true}).then(h => h || fetch(req)));
  }
});
