// Vérifie les exercices de poutres : chaque réponse est recalculée par le solveur, sur beaucoup de tirages.
// Usage : node outils/verifier.cjs [tirages par niveau]
const fs = require('fs'), vm = require('vm'), path = require('path');
const js = f => fs.readFileSync(path.join(__dirname, '../js/contenu', f), 'utf8');
const c = vm.createContext({ console, document: { getElementById: () => null } });
vm.runInContext('window=globalThis', c);
for (const f of ['poutres.js', 'niveaux.js']) vm.runInContext(js(f), c, { filename: f });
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
console.log(err ? `${err} erreurs` : 'aucune erreur'); process.exit(err ? 1 : 0);
