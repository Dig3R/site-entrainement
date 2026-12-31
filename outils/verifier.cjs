// Vérifie les exercices : poutres recalculées par le solveur, masses recalculées à partir du dessin 3D, questions bien formées.
// Usage : node outils/verifier.cjs [tirages par niveau]
const fs = require('fs'), vm = require('vm'), path = require('path');
const js = f => fs.readFileSync(path.join(__dirname, '../js/contenu', f), 'utf8');
const c = vm.createContext({ console, document: { getElementById: () => null } });
vm.runInContext('window=globalThis', c);
for (const f of ['questions.js', 'traits.js', 'plans.js', 'exercices.js', 'cours.js', 'lecons.js', 'poutres.js', 'methodes.js', 'niveaux.js', 'solides.js', 'cao.js', 'sens.js', 'multi.js', 'etudes.js', 'textes.js', 'arbre.js']) vm.runInContext(js(f), c, { filename: f });
const { NIVEAUX, exercice, juge, calcule, nombre, PO } = c, N = +process.argv[2] || 300;
let err = 0; const dit = (...a) => { if (err++ < 25) console.log('ERREUR', ...a); };
const lire = s => calcule(s.replace(/<[^>]*>/g, ''));
const proche = (a, b, k = .004) => Math.abs(a - b) <= Math.max(1e-6, Math.abs(b) * k);

for (let n = 1; n <= NIVEAUX.length; n++) {
  let casse = 0, etapes = 0, masques = 0; const vus = new Set();
  for (let g = 1; g <= N; g++) {
    let x; try { x = exercice(n, g * 7919 + n); } catch (e) { dit(n, g, e.message); continue; }
    vus.add(x.don.join('|')); etapes += x.et.length;
    const tout = JSON.stringify(x); if (/undefined|NaN|Infinity|null\b(?!})/.test(tout.replace(/"mo":null/g, ''))) dit(n, g, 'texte', tout.match(/.{40}(undefined|NaN|Infinity).{20}/)?.[0]);
    if (/—/.test(tout)) dit(n, g, 'tiret long');
    if (x.fin.startsWith('s est inférieur') ) casse++;
    x.et.forEach((e, i) => {
      if (e.o) {
        if (new Set(e.o).size !== e.o.length) dit(n, g, i, 'choix en double', e.o);
        if (!(e.r in e.o) || e.m.length !== e.o.length) dit(n, g, i, 'choix mal formé', e.q);
        return;
      }
      if (!isFinite(e.v) || e.v === 0) dit(n, g, i, e.q, e.v);
      if (!juge(e, e.v).ok || !juge(e, lire(nombre(e.v))).ok) dit(n, g, i, 'la valeur affichée est refusée', e.q, nombre(e.v));
      (e.e || []).forEach(([w, m]) => { const z = juge(e, w); if (z.ok) masques++; else if (!z.m.includes(m)) masques++; });
    });
    // chaîne : la dernière contrainte et la sécurité se déduisent bien des étapes
    if (x.mo) {
      const s = PO.solve(x.mo), M = Math.max(...s.pt.map(p => Math.abs(p[2]))), et = k => x.et.find(e => e.k === k);
      if (et('M') && !proche(M, et('M').v)) dit(n, g, 'M', M, et('M').v, x.txt);
      if (et('RA') && !proche(s.R[0][1], et('RA').v)) dit(n, g, 'RA', s.R[0][1], et('RA').v);
      if (et('RB') && !proche(s.R.at(-1)[1], et('RB').v)) dit(n, g, 'RB', s.R.at(-1)[1], et('RB').v);
      if (et('RC') && !proche(s.R[1][1], et('RC').v)) dit(n, g, 'RC', s.R[1][1], et('RC').v);
      if (et('f')) { const f = Math.max(...s.def.map(d => Math.abs(d[1]))) / x.EI; if (!proche(f, et('f').v)) dit(n, g, 'f', f, et('f').v); }
      if (x.deuxM) { const B = x.mo.sup[1][0], mB = Math.max(...s.pt.filter(p => Math.abs(p[0] - B) < 1e-6).map(p => Math.abs(p[2]))), mT = Math.max(...s.pt.filter(p => p[0] < B).map(p => p[2])); const a = x.et.find(e => e.s.includes('B') && e.u === 'N·mm').v, b = x.et.find(e => e.s?.includes('AB')).v; if (!proche(mB, a) || !proche(mT, b, .006)) dit(n, g, 'porte-à-faux', mB, a, mT, b); }
    }
  }
  console.log(`niveau ${n} : ${NIVEAUX[n - 1].t} | ${vus.size} énoncés différents sur ${N}, ${(etapes / N).toFixed(1)} étapes, ${Math.round(casse / N * 100)} % de pièces qui cassent, ${masques} messages non affichables`);
}
// lecteur de calculs
for (const [s, v] of [['1000x2000/4', 5e5], ['M=1000x2000/4= 500 000 N.mm', 5e5], ['25000/3', 25000 / 3], ['8 333,33', 8333.33], ['500 000 x3/(25000)', 60], ['20×50²/6', 25000 / 3], ['235/60', 235 / 60], ['√(60²+3×20²)', Math.sqrt(4800)], ['32*150000/(π*30^3)', 32 * 15e4 / (Math.PI * 27e3)], ['-30', -30], ['−30,5', -30.5], ['2(3+4)', 14], ['2π', 2 * Math.PI], ['(32*8000/π)^(1/3)', Math.cbrt(32 * 8000 / Math.PI)], ['∛(1000)', 10], ['60 MPa', 60], ['3 000 mm³', 3000], ['12 kN', 12], ['5²', 25], ['-5²', -25], ['', NaN], ['abc', NaN], ['3+', NaN], ['1..2', NaN], ['(3', NaN]]) { const x = calcule(s); if (!(Object.is(x, NaN) && Object.is(v, NaN)) && !(Math.abs(x - v) < 1e-9 * Math.max(1, Math.abs(v)))) dit('calcul', JSON.stringify(s), x, v); }
// questions à choix : quatre réponses différentes, une explication, pas de texte cassé
const casse = /undefined|NaN|Infinity|\[object|—/;
const question = (id, q, o, e, n = 4) => { if (!Array.isArray(o) || o.length !== n || new Set(o).size !== n) dit(id, 'réponses', o); if (!q || !e || casse.test([q, o, e].join(' '))) dit(id, 'texte', q); };
for (const [k, b] of Object.entries(c.BANK)) b.q?.forEach((q, i) => { question(`${k}-${i}`, q[0], q[1], q[2], q[4] ? 5 : 4); if (q[4] && !(q[4] >= 2 && q[4] <= 4)) dit(k, i, 'nombre de bonnes réponses'); });
// mécanique en images : trois ou quatre réponses, un ordre d'affichage complet, la bonne en premier dans la liste
c.SENS.types.forEach((f, t) => { const bons = new Set(); for (let i = 0; i < 80; i++) { const q = f(); question(`image ${t}`, q.q, q.o, q.e, q.o.length); if (q.o.length < 3 || q.o.length > 4 || [...q.od].sort().join() !== q.o.map((_, i) => i).join() || casse.test(q.h)) dit('image', t, q.od, q.o); bons.add(q.od.indexOf(0)); } if (bons.size < 2 && t !== 4) dit('image', t, 'la bonne réponse est toujours à la même place'); });
for (const [n, f] of Object.entries({ VUES: c.VUES, POUTRES: c.POUTRES, MENTAL: c.MENTAL, DIAG: c.DIAG, CALCS: c.CALCS, FONC: c.FONC })) for (let i = 0; i < 40; i++) f(10).forEach(q => question(n, q.q, q.o, q.e));
// pièces 3D : le volume du dessin (théorème de la divergence sur les facettes) doit donner la masse annoncée
const volume = f => f.reduce((v, { p }) => { for (let i = 1; i < p.length - 1; i++) { const [a, b, d] = [p[0], p[i], p[i + 1]]; v += (a[0] * (b[1] * d[2] - b[2] * d[1]) - a[1] * (b[0] * d[2] - b[2] * d[0]) + a[2] * (b[0] * d[1] - b[1] * d[0])) / 6; } return v; }, 0);
let nv = 0;
c.MASSE.types.forEach((f, t) => { for (let i = 0; i < N; i++) { const q = f(); question(`masse ${t}`, q.q, q.o, q.e); if (!(q.v > 0)) dit('masse', t, q.v); if (q.sc) { nv++; const vus = q.sc.f.map(x => x.p); const V = ferme(q.sc.f), W = q.V; if (!proche(V, W, .006)) dit('volume', t, Math.round(V), Math.round(W), q.q); } } });
// relief() ne dessine que le dessus et les côtés visibles : on compte alors les colonnes de matière
function ferme(f) { const haut = f.filter(x => x.p.every(p => p[2] === x.p[0][2]) && x.p[0][2] > 0), aire = p => Math.abs(p.reduce((a, q, i) => { const z = p[(i + 1) % p.length]; return a + q[0] * z[1] - z[0] * q[1]; }, 0) / 2); const v = volume(f), col = haut.reduce((a, x) => a + aire(x.p) * x.p[0][2], 0); return f.some(x => x.p.every(p => p[2] === 0)) ? v : col; }
for (const [k, s] of Object.entries(c.SCENES)) { if (s.n.length < 3 || s.n.includes(k) || s.n.some(x => !c.SCENES[x])) dit('scène', k, s.n); const h = c.SOL3.paire(s.a(), s.b()); if (casse.test(h) || h.length < 1500) dit('dessin', k); }
// le plan du site : chaque thème de mécanique a un cours, des exercices et un essentiel ; le planning ne vise que des étapes qui existent
const etapes = c.BRANCHES.flatMap(b => [...b.pas, ...(b.plus || [])]), ids = new Set(etapes.map(p => p.id));
if (ids.size !== etapes.length) dit('plan', 'étape en double');
for (const b of c.BRANCHES) { for (const k of ['cours', 'exos', 'ess']) if (b.cote === 'meca' && !b.pas.some(p => p.part === k)) dit('plan', b.id, 'sans', k); b.pas.forEach(p => { if (!['cours', 'exos', 'ess'].includes(p.part) || !(p.mn > 0)) dit('plan', p.id); }); }
for (const p of etapes) if (p.r && !(p.ch && c.LIGNES[p.r])) dit('plan', p.id, 'ligne groupée incomplète');
for (const t of c.JOURS.flatMap(d => d.l)) for (const i of t.p || []) if (!ids.has(i)) dit('planning', t.k, i);
if (new Set(c.JOURS.flatMap(d => d.l).map(t => t.k)).size !== c.JOURS.flatMap(d => d.l).length) dit('planning', 'clé en double');
c.LECONS.forEach((l, i) => { if (!/<div class="ret"><h3>[^<]*<\/h3><ul>[\s\S]*?<\/ul><\/div>/.test(l.h)) dit('cours', i + 1, 'sans essentiel'); if (!etapes.some(p => p.h === 'lecon-' + (i + 1))) dit('cours', i + 1, 'absent du plan'); });
console.log(`${c.BRANCHES.length} thèmes, ${c.BRANCHES.reduce((a, b) => a + b.pas.length, 0)} étapes, ${c.LECONS.length} cours`);
console.log(`${Object.values(c.BANK).reduce((a, b) => a + (b.q?.length || 0), 0)} questions fixes, ${Object.keys(c.SCENES).length} pièces 3D, ${nv} masses comparées au dessin`);
console.log(err ? `${err} erreurs` : 'aucune erreur'); process.exit(err ? 1 : 0);
