// Progression. Elle est gardée dans ce navigateur, et aussi dans la base privée de la page quand on l'ouvre sur claude.ai :
// c'est ce qui permet de la retrouver sur le téléphone et sur l'ordinateur.
const $ = id => document.getElementById(id);
// VIEILLE : la clé des versions d'avant 17 h le 31 décembre. Un onglet resté ouvert peut encore l'écrire : on la lit, on ne l'écrit plus.
const CLE = 'prepa-maki-v2', VIEILLE = 'prepa-maki-v1', SECOURS = 'prepa-secours';
// a : dernière réponse à chaque question (1 juste, 0 faux)   ex : examens passés        p : cases cochées à la main
// t : textes écrits          c : exercices au hasard [justes, faits]      g : leurs dix derniers résultats ('1101')
// l : pages lues             k : calculette       niv : niveaux de poutres { 3: { ok, nb, tps } }
// vu : feuilles déjà vues vertes sur l'arbre      j : journal             m : heure de la dernière modification
// h : temps de travail (voir temps.js)            f : étapes remises à la main (page « Retrouver ma progression »)
// z : heure de la dernière remise à zéro ; un état d'avant cette heure est ignoré
const vide = () => ({ a: {}, ex: [], p: {}, t: {}, c: {}, g: {}, l: {}, k: {}, niv: {}, vu: {}, j: [], h: {}, f: {}, m: 0, z: 0 });
const copie = o => JSON.parse(JSON.stringify(o));
let S = vide();

// écriture stable d'un état, sans l'heure ni le temps de travail, pour comparer deux appareils
const stable = o => Array.isArray(o) ? '[' + o.map(stable) + ']' : o && typeof o === 'object' ? '{' + Object.keys(o).sort().map(k => k + ':' + stable(o[k])) + '}' : JSON.stringify(o) ?? 'null';
const memes = (x, y) => stable({ ...x, m: 0, h: 0 }) === stable({ ...y, m: 0, h: 0 });
// réunit deux états sans rien perdre ; en cas de désaccord, le plus récent l'emporte
const reunir = (x, y) => {
  x = Object.assign(vide(), copie(x)); y = Object.assign(vide(), copie(y));
  if (x.z !== y.z) return x.z > y.z ? x : y;
  const [v, n] = x.m > y.m ? [y, x] : [x, y], r = vide();
  r.z = n.z;
  for (const k of ['a', 'p', 't', 'l', 'k', 'vu', 'f']) r[k] = { ...v[k], ...n[k] };
  for (const k of new Set([...Object.keys(v.c), ...Object.keys(n.c)])) { const q = (n.c[k]?.[1] || 0) >= (v.c[k]?.[1] || 0) ? n : v; r.c[k] = q.c[k]; if (q.g[k] !== undefined) r.g[k] = q.g[k]; }
  for (const k of new Set([...Object.keys(v.niv), ...Object.keys(n.niv)])) { const a = v.niv[k] || {}, b = n.niv[k] || {}, tps = [a.tps, b.tps].filter(Boolean); r.niv[k] = { ok: Math.max(a.ok || 0, b.ok || 0), nb: Math.max(a.nb || 0, b.nb || 0), ...(tps.length ? { tps: Math.min(...tps) } : {}) }; }
  const uniques = (l, f) => [...new Map(l.map(e => [f(e), e])).values()];
  r.ex = uniques([...v.ex, ...n.ex], e => e.d + e.x + e.s).sort((a, b) => (a.q || 0) - (b.q || 0));
  r.j = uniques([...v.j, ...n.j], e => e.t + e.k).sort((a, b) => a.t - b.t).slice(-500);
  // le temps : chaque appareil a son compteur, on garde le plus grand de chacun, et ils s'additionnent à l'affichage
  for (const o of [v, n]) for (const [d, ap] of Object.entries(o.h)) for (const [a, th] of Object.entries(ap)) for (const [k, s] of Object.entries(th)) { const c = ((r.h[d] ??= {})[a] ??= {}); c[k] = Math.max(c[k] || 0, s); }
  r.m = n.m;
  return r;
};

// ---- enregistrement dans le navigateur
// Le site peut être ouvert dans plusieurs onglets. Avant d'écrire, chacun reprend donc ce que les autres ont enregistré :
// un onglet en retard ne peut plus effacer le travail d'un autre.
const lire = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const deja = {};                                 // dernier texte lu ou écrit, pour chaque clé
let enregistre = 0;                              // heure du dernier enregistrement réussi, 0 si le navigateur refuse
// 0 : rien de neuf, 1 : seulement du temps de travail, 2 : de la progression
const rassembler = () => {
  let neuf = 0;
  for (const k of [VIEILLE, CLE]) {
    const t = lire(k); if (!t || t === deja[k]) continue;
    deja[k] = t;
    try { const u = reunir(S, JSON.parse(t)); neuf = Math.max(neuf, memes(u, S) ? stable(u.h) === stable(S.h) ? 0 : 1 : 2); S = u; } catch (e) {}
  }
  return neuf;
};
const ranger = () => {
  rassembler();
  const t = JSON.stringify(S);
  try { localStorage.setItem(CLE, t); } catch (e) {}
  if (lire(CLE) === t) { deja[CLE] = t; enregistre = Date.now(); secourir(t); } else enregistre = 0;
};
const save = () => { S.m = Date.now(); ranger(); Sync.demander(); };

// copies de secours : une toutes les dix minutes de travail, les douze dernières
const secours = () => { try { return JSON.parse(lire(SECOURS)) || []; } catch (e) { return []; } };
let dernier = secours()[0]?.t || 0;
const secourir = t => {
  if (Date.now() - dernier < 6e5 || !S.m) return;
  const l = [{ t: Date.now(), s: t }, ...secours()]; dernier = Date.now();
  for (let n = 12; n; n -= 4) try { localStorage.setItem(SECOURS, JSON.stringify(l.slice(0, n))); return; } catch (e) {}
};

ranger();
// un autre onglet vient d'écrire, ou on revient sur celui-ci
const relire = () => { const n = rassembler(); if (n === 2) rafraichir(); else if (n) direTemps(); };
addEventListener('storage', e => { if (!e.key || e.key === CLE || e.key === VIEILLE) relire(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) relire(); });
addEventListener('pageshow', e => { if (e.persisted) relire(); });
try { navigator.storage?.persist?.(); } catch (e) {}

// ajoute une ligne au journal : k = lu, serie, niveau, exo, examen, oral, remis
const noter = (k, x) => { S.j.push({ t: Date.now(), k, ...x }); if (S.j.length > 500) S.j.splice(0, S.j.length - 500); save(); };

// ---- progression dans un lien, pour passer d'un appareil ou d'un navigateur à l'autre. Elle est après le #, donc jamais envoyée au serveur.
const enTexte = u => { let r = ''; for (let i = 0; i < u.length; i += 8192) r += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(r).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const enOctets = t => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const passer = async (u, F) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new F('gzip'))).arrayBuffer());
const emballer = async o => { const u = new TextEncoder().encode(JSON.stringify(o)); return window.CompressionStream ? 'g' + enTexte(await passer(u, CompressionStream)) : 'j' + enTexte(u); };
// on ne garde que des valeurs simples, et sans balises en dehors des textes écrits par l'utilisateur
const propre = o => Array.isArray(o) ? o.map(propre) : o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).map(([k, v]) => [propre(k), propre(v)])) : typeof o === 'string' ? o.replace(/[<>&"]/g, '') : o;
const deballer = async t => {
  t = t.trim().replace(/^[^#{]*#reprise=/, '');
  const x = JSON.parse(t[0] === '{' ? t : new TextDecoder().decode(t[0] === 'g' ? await passer(enOctets(t.slice(1)), DecompressionStream) : enOctets(t.slice(1))));
  if (!x || typeof x !== 'object' || !x.a) throw 0;
  return { ...propre(x), t: x.t && typeof x.t === 'object' ? x.t : {}, z: S.z };
};
const lienDe = async () => `${location.origin}${location.pathname}#reprise=${await emballer({ ...S, k: {}, vu: {} })}`;
const reprendre = x => { S = reunir(S, x); save(); };

const Sync = {
  doc: null, etat: 'local', attente: 0, occupe: false, pret: false,
  demander() { if (!this.pret) return; clearTimeout(this.attente); this.attente = setTimeout(() => this.envoyer(), 1200); },
  async envoyer() {
    if (!this.pret) return;
    if (this.occupe) return this.demander();
    this.occupe = true; clearTimeout(this.attente); this.attente = 0;
    try { await this.doc.set(copie(S)); this.etat = 'ok'; } catch (e) { this.etat = 'echec'; }
    this.occupe = false; this.dire();
  },
  dire() { const e = $('synchro'); if (e) e.innerHTML = this.texte(); },
  texte() {
    return { ok: 'Ta progression est enregistrée sur ton compte Claude. Tu la retrouves sur ton téléphone et sur ton ordinateur.',
      echec: 'Ta progression est gardée sur cet appareil. L\'enregistrement en ligne n\'a pas répondu, le site réessaiera à la prochaine réponse.',
      local: 'Ta progression est gardée dans ce navigateur. Safari, l\'icône de l\'écran d\'accueil et une page ouverte depuis une autre appli ont chacun la leur : ouvre toujours le site au même endroit.' }[this.etat];
  },
  async ouvrir(rafraichir) {
    if (!window.claude?.use) return;
    try {
      const [db, qui] = await Promise.all([claude.use('db'), claude.use('user')]), id = db && qui && await qui.id();
      if (!id) return;
      this.doc = db.doc(`data/users/${id}/progression`);
      this.doc.onSnapshot(s => {
        if (s.metadata.fromCache || s.metadata.hasPendingWrites) return;
        const loin = s.exists ? Object.assign(vide(), copie(s.data())) : null;
        let change = false;
        if (loin) { const u = reunir(S, loin); change = !memes(u, S); S = u; ranger(); }
        this.pret = true;
        if (!loin || !memes(loin, S)) { S.m = Date.now(); this.demander(); } else { this.etat = 'ok'; this.dire(); }
        if (change) rafraichir();
      }, () => { this.pret = false; this.etat = 'echec'; this.dire(); });
    } catch (e) { this.etat = 'local'; }
  }
};
addEventListener('visibilitychange', () => { if (document.hidden && Sync.attente) Sync.envoyer(); });
