/* Enrolada sem internet. A rede vem sempre primeiro, para ninguém ficar preso numa versão velha: com sinal, o jogo
   é o do site; sem sinal (ou com a rede travada por mais de 4 segundos), vale a última cópia guardada. */
const CACHE = 'enrolada-1';
const ARQUIVOS = ['./', 'manifest.webmanifest', 'icone-180.png', 'icone-192.png', 'icone-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  const u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== self.location.origin) return;
  /* Uma cópia só por arquivo: "?v=3" e "index.html" guardam e leem no mesmo lugar que o endereço puro. */
  const chave = u.origin + u.pathname.replace(/index\.html$/, '');
  const rede = fetch(r).then(resp => {
    if (resp.ok) { const copia = resp.clone(); caches.open(CACHE).then(c => c.put(chave, copia)); }
    return resp;
  });
  const guardada = () => caches.match(chave).then(m => m || (r.mode === 'navigate' ? caches.match('./') : undefined));
  e.respondWith(
    Promise.race([rede, new Promise((_, nao) => setTimeout(nao, 4000))])
      .catch(() => guardada().then(m => m || rede))
  );
});
