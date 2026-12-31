// Garde une copie du site dans le téléphone, pour l'ouvrir sans réseau.
// Avec du réseau, la version la plus récente passe d'abord ; après 3 secondes d'attente, la copie prend le relais.
// Une page et ses fichiers viennent toujours de la même version : tout du réseau, ou tout de la copie.
const CACHE = 'entrainement';
// la liste des fichiers se lit dans index.html et dans la feuille de style : rien à tenir à jour ici
const fichiers = async () => {
  const lire = u => fetch(u, { cache: 'no-cache' }).then(r => r.text());
  const [html, css] = await Promise.all([lire('index.html'), lire('css/site.css')]);
  return [...new Set(['./', 'index.html', ...[...html.matchAll(/(?:src|href)="((?:js|css|icones)\/[^"]+|manifest\.json)"/g)].map(m => m[1]), ...[...css.matchAll(/url\(\.\.\/(polices\/[^)]+)\)/g)].map(m => m[1]), ...Array.from({ length: 8 }, (_, i) => `audio/a${i + 1}.mp3`)])];
};
// la copie se remplace d'un bloc, une fois que tous les fichiers sont arrivés
const copier = async () => {
  const l = await Promise.all((await fichiers()).map(async u => { const r = await fetch(u, { cache: 'no-cache' }); if (r.status !== 200) throw new Error(u); return [u, r]; }));
  const c = await caches.open(CACHE); await Promise.all(l.map(([u, r]) => c.put(u, r)));
};
self.addEventListener('install', e => e.waitUntil(copier().then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
// Safari lit les sons par morceaux : on découpe la copie
const morceau = async (r, plage) => {
  const b = await r.arrayBuffer(), m = /bytes=(\d+)-(\d*)/.exec(plage), d = m ? +m[1] : 0, f = m && m[2] ? Math.min(+m[2], b.byteLength - 1) : b.byteLength - 1;
  return new Response(b.slice(d, f + 1), { status: 206, headers: { 'Content-Type': 'audio/mpeg', 'Content-Range': `bytes ${d}-${f}/${b.byteLength}`, 'Content-Length': String(f - d + 1), 'Accept-Ranges': 'bytes' } });
};
let deLaCopie = false;   // la dernière page ouverte vient-elle de la copie ?
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET' || u.origin !== location.origin) return;
  const reseau = () => fetch(q, { cache: 'no-cache' });
  e.respondWith((async () => {
    const copie = await (await caches.open(CACHE)).match(q, { ignoreSearch: true }), plage = q.headers.get('range');
    if (q.mode === 'navigate') {
      const r = copie ? await Promise.race([reseau().catch(() => null), new Promise(f => setTimeout(f, 3000, null))]) : await reseau();
      deLaCopie = !r;
      if (r) e.waitUntil(copier().catch(() => {}));
      return r || copie;
    }
    if (copie && (deLaCopie || /\.(mp3|woff2)$/.test(u.pathname))) return plage ? morceau(copie, plage) : copie;
    return reseau().catch(() => copie || Response.error());
  })());
});
