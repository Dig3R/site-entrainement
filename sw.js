// Garde une copie du site dans le téléphone, pour l'ouvrir sans réseau.
// Avec du réseau, la version la plus récente passe d'abord ; après 3 secondes d'attente, la copie prend le relais.
const CACHE = 'entrainement';
// la liste des fichiers se lit dans index.html et dans la feuille de style : rien à tenir à jour ici
const fichiers = async () => {
  const lire = u => fetch(u, { cache: 'no-cache' }).then(r => r.text());
  const [html, css] = await Promise.all([lire('index.html'), lire('css/site.css')]);
  return [...new Set(['./', 'index.html', ...[...html.matchAll(/(?:src|href)="((?:js|css|icones)\/[^"]+|manifest\.json)"/g)].map(m => m[1]), ...[...css.matchAll(/url\(\.\.\/(polices\/[^)]+)\)/g)].map(m => m[1]), ...Array.from({ length: 8 }, (_, i) => `audio/a${i + 1}.mp3`)])];
};
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  await c.addAll((await fichiers()).map(u => new Request(u, { cache: 'no-cache' })));
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
// Safari lit les sons par morceaux : on découpe la copie
const morceau = async (r, plage) => {
  const b = await r.arrayBuffer(), m = /bytes=(\d+)-(\d*)/.exec(plage), d = m ? +m[1] : 0, f = m && m[2] ? Math.min(+m[2], b.byteLength - 1) : b.byteLength - 1;
  return new Response(b.slice(d, f + 1), { status: 206, headers: { 'Content-Type': 'audio/mpeg', 'Content-Range': `bytes ${d}-${f}/${b.byteLength}`, 'Content-Length': String(f - d + 1), 'Accept-Ranges': 'bytes' } });
};
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), copie = await c.match(q, { ignoreSearch: true }), plage = q.headers.get('range');
    if (copie && /\.(mp3|woff2)$/.test(u.pathname)) return plage ? morceau(copie, plage) : copie;
    const reseau = fetch(q, { cache: 'no-cache' }).then(r => { if (r.status === 200 && !plage) c.put(q, r.clone()); return r; });
    return copie ? Promise.race([reseau.catch(() => copie), new Promise(r => setTimeout(r, 3000, copie))]) : reseau;
  })());
});
