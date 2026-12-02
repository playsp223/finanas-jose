/* Financeiro José: atualização automática.
   O app baixa do GitHub o index.html mais novo e guarda em cache ("fj-latest.html").
   Aqui, ao abrir a página, comparo a versão guardada com a do servidor e entrego a mais nova.
   Sem internet, entrego a guardada. */
const C = 'fj-app', K = 'fj-latest.html';
const build = t => +((t.match(/<meta name="fj-build" content="(\d+)"/) || [])[1] || 0);
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate') return;
  e.respondWith((async () => {
    const cache = await caches.open(C), g = await cache.match(K);
    let net = null;
    try { net = await Promise.race([fetch(e.request, { cache:'no-store' }), new Promise((_, rej) => setTimeout(rej, 4000))]); } catch (x) {}
    if (!g) return net || Response.error();
    const gt = await g.text();
    if (net && net.ok) { const nt = await net.clone().text(); if (build(nt) >= build(gt)) return net; }
    return new Response(gt, { headers:{ 'Content-Type':'text/html; charset=utf-8' } });
  })());
});
