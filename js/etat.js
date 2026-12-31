// Progression. Elle est gardée dans ce navigateur, et aussi dans la base privée de la page quand on l'ouvre sur claude.ai :
// c'est ce qui permet de la retrouver sur le téléphone et sur l'ordinateur.
const $ = id => document.getElementById(id);
const CLE = 'prepa-maki-v1';
// a : dernière réponse à chaque question (1 juste, 0 faux)   ex : examens passés        p : cases cochées à la main
// t : textes écrits          c : exercices au hasard [justes, faits]      g : leurs dix derniers résultats ('1101')
// l : pages lues             k : calculette       niv : niveaux de poutres { 3: { ok, nb, tps } }
// vu : feuilles déjà vues vertes sur l'arbre      j : journal             m : heure de la dernière modification
// h : temps de travail (voir temps.js)   z : heure de la dernière remise à zéro ; un état d'avant cette heure est ignoré
const vide = () => ({ a: {}, ex: [], p: {}, t: {}, c: {}, g: {}, l: {}, k: {}, niv: {}, vu: {}, j: [], h: {}, m: 0, z: 0 });
const copie = o => JSON.parse(JSON.stringify(o));
let S = vide();
try { S = Object.assign(S, JSON.parse(localStorage.getItem(CLE) || '{}')); } catch (e) {}
const ranger = () => { try { localStorage.setItem(CLE, JSON.stringify(S)); } catch (e) {} };
const save = () => { S.m = Date.now(); ranger(); Sync.demander(); };
// ajoute une ligne au journal : k = lu, serie, niveau, exo, examen, oral
const noter = (k, x) => { S.j.push({ t: Date.now(), k, ...x }); if (S.j.length > 500) S.j.splice(0, S.j.length - 500); save(); };

// écriture stable d'un état, sans l'heure ni le temps de travail, pour comparer deux appareils
const stable = o => Array.isArray(o) ? '[' + o.map(stable) + ']' : o && typeof o === 'object' ? '{' + Object.keys(o).sort().map(k => k + ':' + stable(o[k])) + '}' : JSON.stringify(o) ?? 'null';
const memes = (x, y) => stable({ ...x, m: 0, h: 0 }) === stable({ ...y, m: 0, h: 0 });
// réunit deux états sans rien perdre ; en cas de désaccord, le plus récent l'emporte
const reunir = (x, y) => {
  x = Object.assign(vide(), copie(x)); y = Object.assign(vide(), copie(y));
  if (x.z !== y.z) return x.z > y.z ? x : y;
  const [v, n] = x.m > y.m ? [y, x] : [x, y], r = vide();
  r.z = n.z;
  for (const k of ['a', 'p', 't', 'l', 'k', 'vu']) r[k] = { ...v[k], ...n[k] };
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
      local: 'Ta progression est gardée sur cet appareil. Pour la reprendre ailleurs, copie-la ici et colle-la là-bas.' }[this.etat];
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
