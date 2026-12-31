// Ce qui est acquis, ce qu'il reste, et le dessin de l'arbre.
const B = window.BANK;
// toutes les questions fixes : Q par identifiant, T la liste des identifiants par thème
const Q = {}, T = {};
for (const [k, th] of Object.entries(B)) {
  T[k] = [];
  const add = (q, id, x) => { Q[id] = { id, k, q: q[0], o: q[1], e: q[2], f: q[3], ...x }; T[k].push(id); };
  th.q?.forEach((q, i) => add(q, `${k}-${i}`));
  th.plans?.forEach((x, i) => x[3].forEach((q, j) => add(q, `${k}-${i}-${j}`, { g: k + i, pl: i })));
  th.textes?.forEach((x, i) => x[2].forEach((q, j) => add(q, `${k}-${i}-${j}`, { g: k + i, tx: i })));
  th.audios?.forEach((x, i) => x[1].forEach((q, j) => add(q, `${k}-${i}-${j}`, { g: k + i, au: x[0] })));
}
const PAS = {}, BR = {};
BRANCHES.forEach(b => { BR[b.id] = b; b.pas.forEach((p, i) => { p.b = b; p.i = i; PAS[p.id] = p; }); });
const parPage = h => Object.values(PAS).find(p => p.h === h);
const borne = x => Math.max(0, Math.min(1, x));
const pc = x => Math.round(x * 100) + ' %';
const pl = (n, s) => `${n} ${s}${n > 1 ? 's' : ''}`;

// questions fixes d'une étape
const idsDe = p => p.bq ? T[p.bq] : p.lot ? T[p.lot[0]].slice(p.lot[1], p.lot[2]) : p.pl !== undefined ? T.plan.filter(i => Q[i].pl === p.pl) : p.tx !== undefined ? T.lire.filter(i => Q[i].tx === p.tx) : p.au ? T.ecoute.filter(i => p.au.includes(+i.split('-')[1])) : [];
// avancement d'une étape : [part de 0 à 1, texte court]
const avance = p => {
  if (p.lu !== undefined) return S.l[p.lu] ? [1, 'Lu'] : [0, ''];
  if (p.or) return S.l[p.or] ? [1, 'Fait'] : [0, ''];
  if (p.niv) { const o = S.niv[p.niv]?.ok || 0; return [borne(o / 3), o >= 3 ? 'Validé' : o ? `${o} sur 3` : '']; }
  if (p.gen) { const g = S.g[p.gen] || '', c = S.c[p.gen], n = g.length ? [...g].filter(x => x === '1').length : Math.min(c?.[0] || 0, 7); return [borne(n / 8), g.length ? `${n} sur ${g.length}` : c ? `${c[0]} sur ${c[1]}` : '']; }
  const ids = idsDe(p), ok = ids.filter(i => S.a[i] === 1).length, vu = ids.some(i => S.a[i] !== undefined);
  return [borne(ok / Math.ceil(ids.length * .8)), vu ? `${ok} sur ${ids.length}` : ''];
};
const acquis = p => avance(p)[0] >= 1;
const deBranche = b => { const l = b.pas.map(p => avance(p)[0]); return { p: l.reduce((a, x) => a + x, 0) / l.length, ok: l.filter(x => x >= 1).length, n: l.length }; };
const meilleur = x => S.ex.filter(e => e.x === x).reduce((m, e) => Math.max(m, e.s), -1);
const EXCOTE = { meca: ['diag', 'plans', 'meca', 'sprint'], en: ['en'] };
const deCote = c => { const l = [...BRANCHES.filter(b => !c || b.cote === c).flatMap(b => b.pas.map(p => avance(p)[0])), ...Object.keys(EXCOTE).filter(k => !c || k === c).flatMap(k => EXCOTE[k]).map(x => borne(meilleur(x) / 80))]; return { p: l.reduce((a, x) => a + x, 0) / l.length, ok: l.filter(x => x >= 1).length, n: l.length }; };
const palier = p => PALIERS.findLastIndex(x => p >= x.p);

// ---- planning
const pad = n => String(n).padStart(2, '0');
const jourDe = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const nbSeries = k => S.j.filter(e => e.k === 'serie' && e.id === k).length;
const nbCours = () => LECONS.filter((_, i) => S.l[i]).length;
// part faite d'une tâche : [fait, total], ou null si elle se coche à la main
const tache = t => {
  const l = [];
  t.p?.forEach(i => l.push(acquis(PAS[i])));
  if (t.ex) l.push(S.ex.some(e => e.x === t.ex));
  if (t.se) for (const [k, n] of Object.entries(t.se)) for (let i = 0; i < n; i++) l.push(nbSeries(k) > i);
  if (t.le) for (let i = 0; i < t.le; i++) l.push(nbCours() > i);
  return l.length ? [l.filter(Boolean).length, l.length] : null;
};
const faite = t => { const a = tache(t); return !!S.p[t.k] || (!!a && a[0] === a[1]); };
// où mène une tâche : sa première étape pas encore acquise
const cible = t => {
  const p = t.p?.map(i => PAS[i]).find(x => !acquis(x));
  if (p) return { p };
  if (t.ex && !S.ex.some(e => e.x === t.ex)) return { x: t.ex };
  if (t.se) { const k = Object.keys(t.se).find(q => nbSeries(q) < t.se[q]); if (k) return { s: k }; }
  if (t.le) { const i = conseilles()[0]; return { h: i === undefined ? 'cours' : 'lecon-' + (i + 1) }; }
  if (t.p) return { p: PAS[t.p[0]] };
  if (t.ex) return { x: t.ex };
  return t.h ? { h: t.h } : null;
};
// attributs d'un lien ou d'un bouton selon la cible
const vers = c => !c ? '' : c.p ? (c.p.h ? `href="#${c.p.h}"` : `href="#" data-pas="${c.p.id}"`) : c.x ? `href="#" data-x="${c.x}"` : c.s ? `href="#" data-t="${c.s}"` : `href="#${c.h}"`;
const duJour = () => JOURS.find(d => d.d === jourDe()) || JOURS.find(d => d.d > jourDe());
// ce qu'il y a de plus utile à faire maintenant
const suite = () => {
  const q = enPause(); if (q) return { c: { h: 'quiz' }, t: `Reprendre : ${q.titre}` };
  // d'abord les bases des jours passés, puis le programme du jour ; à la veille des tests, le jour passe avant
  const j = duJour(), manque = x => !faite(x) && cible(x), avant = JOURS.filter(d => d.d < jourDe()).flatMap(d => d.l).filter(x => x.base), veille = JOURS.indexOf(j) >= JOURS.length - 2;
  const t = (j ? veille ? [...j.l, ...avant] : [...avant, ...j.l] : []).find(manque);
  if (t) { const c = cible(t); return { c, t: c.p ? c.p.t : t.t }; }
  const p = [...BR.niveaux.pas, ...Object.values(PAS)].find(x => !acquis(x));
  return p ? { c: { p }, t: p.t, sup: 1 } : { c: { x: 'meca' }, t: 'Un examen blanc de plus', sup: 1 };
};

// ---- dessin : des branches en espalier, comme des consoles encastrées dans le tronc
const FEUILLE = 'M0 0C6.6-5 8.6-15 0-26C-8.6-15-6.6-5 0 0z', DEMI = 'M0 0C6.6-5 8.6-15 0-26z';
const feuille = (x, y, a, k, c) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a}) scale(${k})"><g class="f ${c}"><path d="${FEUILLE}"/>${c.includes('mi') ? `<path class="d" d="${DEMI}"/>` : ''}<path class="n" d="M0-3V-19"/></g></g>`;
// état d'une feuille : ok acquise, mi commencée, su à faire maintenant, neuf vient de verdir
const etatFeuille = (p, s) => { const a = avance(p)[0]; return a >= 1 ? 'ok' + (S.vu[p.id] ? '' : ' neuf') : p === s ? 'su' : a > 0 ? 'mi' : ''; };
const rameau = (b, w, s, haut, grand) => {
  const n = b.pas.length, max = haut ? 1.75 : grand ? 1.5 : 1.1, d0 = haut ? 26 : 20, k = Math.min(max, (w - d0 - 8) / n / 10), h1 = 27 * max + 12, h = h1 + 27 * max * .9 + 6;
  const c = (t, dy) => [2 * (1 - t) * t * w * .6 + t * t * (w - 4), (1 - t) ** 2 * h1 + 2 * (1 - t) * t * h1 + t * t * (h1 - 11) + dy];
  const bois = `M0 ${h1 - 5}Q${w * .6} ${h1 - 5} ${w - 3} ${h1 - 13}L${w - 3} ${h1 - 10}Q${w * .6} ${h1 + 3} 0 ${h1 + 5}z`, av = deBranche(b).p;
  // répartit les feuilles à pas constant le long de la branche
  const xs = b.pas.map((_, i) => d0 + (w - d0 - 12) * (n === 1 ? .5 : i / (n - 1)) * (n < 5 ? .82 : 1));
  const tx = x => { let a = 0, z = 1; for (let i = 0; i < 22; i++) { const m = (a + z) / 2; c(m, 0)[0] < x ? a = m : z = m; } return a; };
  return `<svg class="ram" viewBox="0 0 ${w} ${h.toFixed(0)}" width="${w}" height="${h.toFixed(0)}" aria-hidden="true"><path class="bois" d="${bois}"/><clipPath id="cp-${b.id}${haut ? 'h' : ''}"><rect width="${(w * av).toFixed(1)}" height="${h}"/></clipPath><path class="seve" clip-path="url(#cp-${b.id}${haut ? 'h' : ''})" d="${bois}"/>${b.pas.map((p, i) => { const up = i % 2 === 0, [x, y] = c(tx(xs[i]), up ? -3 : 3); return feuille(x, y, up ? 24 : 156, k, etatFeuille(p, s)); }).join('')}</svg>`;
};
const fruit = (x, y, x0, y0, k) => { const m = meilleur(k), ok = m >= 80, g = x < x0 ? -1 : 1; return `<path class="tige" d="M${x0} ${y0}C${x0 + g * 14} ${y0 - 13} ${x - g * 3} ${y - 40} ${x} ${y - 14}"/><path class="fl" d="M${x} ${y - 14}q${g * 5}-9 ${g * 15}-8q${g * -4} 9 ${g * -15} 8z"/><g class="fruit ${ok ? 'ok' : m >= 0 ? 'mi' : ''}"><circle cx="${x}" cy="${y}" r="15"/>${m >= 0 ? `<text x="${x}" y="${y + 5}">${m}</text>` : ''}</g>`; };
const cime = c => { const l = EXCOTE[c], w = 240, m = w / 2, pos = l.length > 1 ? [[-40, 60, 46], [40, 60, 46], [-92, 46, 30], [92, 46, 30]] : [[30, 54, 40]]; return `<svg class="cimes" viewBox="0 0 ${w} 80" width="${w}" height="80" aria-hidden="true"><path class="bois" d="M${m - 3.6} 80Q${m - 3} 44 ${m} 12Q${m + 3} 44 ${m + 3.6} 80z"/>${l.map((k, i) => fruit(m + pos[i][0], pos[i][1], m, pos[i][2], k)).join('')}</svg>`; };
const SOL = `<svg class="sol" viewBox="0 0 200 26" width="200" height="26" aria-hidden="true"><path d="M4 3H196"/>${Array.from({ length: 16 }, (_, i) => `<path d="M${16 + i * 12} 4l-11 15"/>`).join('')}</svg>`;
// un côté de l'arbre : cime (examens), étages de deux branches, tronc encastré dans le sol
const espalier = (c, w, s, grand) => {
  const l = BRANCHES.filter(b => b.cote === c), a = deCote(c), n = c === 'meca' ? 'Mécanique' : 'Anglais';
  return `<div class="esp ${c}"><a class="cime" href="#examens" aria-label="Examens blancs, ${n.toLowerCase()} : ${EXCOTE[c].filter(k => meilleur(k) >= 80).length} réussis sur ${EXCOTE[c].length}"><b>${EXCOTE[c].length > 1 ? 'Examens blancs' : 'Examen blanc'}</b>${cime(c)}</a>
<svg class="tronc" viewBox="0 0 24 100" preserveAspectRatio="none" aria-hidden="true"><path class="bois" d="M8.5 0H15.5L23 100H1z"/><clipPath id="cp-${c}"><rect y="${(100 - a.p * 100).toFixed(1)}" width="24" height="100"/></clipPath><path class="seve" clip-path="url(#cp-${c})" d="M8.5 0H15.5L23 100H1z"/></svg>
${l.map((b, i) => { const v = deBranche(b); return `<a class="br ${i % 2 ? 'dr' : 'ga'}" href="#b-${b.id}" aria-label="${b.t} : ${v.ok} étapes acquises sur ${v.n}"><span class="nom"><b>${b.c}</b> <i>${v.ok}/${v.n}</i></span>${rameau(b, w, s, false, grand)}</a>`; }).join('')}
${SOL}<p class="titre"><b>${n}</b> ${pc(a.p)}</p></div>`;
};
// petite feuille seule, pour les listes
const puce = (p, s) => `<svg class="puce" viewBox="-12 -29 24 32" width="26" height="34" aria-hidden="true"><g class="f ${etatFeuille(p, s).replace(' neuf', '')}"><path d="${FEUILLE}"/>${avance(p)[0] > 0 && !acquis(p) ? `<path class="d" d="${DEMI}"/>` : ''}<path class="n" d="M0-3V-19"/></g></svg>`;
// plaquettes de rugosité : le palier de finition atteint
const plaquettes = i => `<div class="plq" role="img" aria-label="Finition atteinte : ${PALIERS[i].n}, Ra ${PALIERS[i].ra}">${PALIERS.map((x, j) => `<span class="${j <= i ? 'on' : ''}${j === i ? ' ici' : ''}" style="--pas:${[9, 7, 5, 3.6, 2.6, 0][j]}px"><i></i></span>`).join('')}</div>`;
