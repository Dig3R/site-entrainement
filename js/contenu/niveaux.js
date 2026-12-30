// Poutres par niveaux : chaque niveau tire des valeurs, puis rend un énoncé, deux figures et des étapes corrigées.
// Une étape chiffrée : { q question, s symbole, u unité, v valeur, i indice, d calcul, e erreurs fréquentes [[valeur, message]] }
// Une étape à choix : { q, o réponses, r numéro de la bonne, m messages des mauvaises, i, d }
// Pour ajouter un niveau : une entrée de plus dans NIVEAUX, à la fin du fichier.
{
const { t, P: tr, fl, mur, svg, H, B } = PO;

// ---- hasard reproductible : la même graine redonne le même exercice
const alea = g => {
  let a = g >>> 0;
  const f = () => { a = a + 0x6D2B79F5 | 0; let x = Math.imul(a ^ a >>> 15, 1 | a); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
  f.de = l => l[f() * l.length | 0];
  f.mele = l => { l = [...l]; for (let i = l.length; i > 1;) { const j = f() * i-- | 0; [l[i], l[j]] = [l[j], l[i]]; } return l; };
  return f;
};
const tirer = f => { for (let i = 0; i < 6000; i++) { const x = f(); if (x) return x; } throw Error('tirage impossible'); };
// la plupart des pièces tiennent, une sur sept ne tient pas : il faut savoir le voir
const marge = r => { const casse = r() < .15; return k => casse ? k > .6 && k < .96 : k > 1.2 && k < 6; };

// ---- écriture des nombres
const nb = (x, d) => { const a = Math.abs(x); return x.toLocaleString('fr-FR', { maximumFractionDigits: d ?? (a >= 1000 ? 0 : a >= 10 ? 1 : 2) }).replace('-', '−'); };
const lg = L => L >= 1000 ? nb(L / 1000, 2) + ' m' : nb(L) + ' mm';
const ef = F => F >= 1000 && F % 100 === 0 ? nb(F / 1000, 2) + ' kN' : nb(F) + ' N';
const MAT = { s235: ['acier S235', 235, 210000], s355: ['acier S355', 355, 210000], alu: ['aluminium 6082 T6', 250, 70000], crmo: ['acier 42CrMo4 traité', 650, 210000] };
const RECT = [[10, 30], [10, 40], [12, 40], [15, 30], [15, 40], [20, 30], [20, 40], [20, 50], [20, 60], [25, 50], [30, 50], [30, 60], [40, 60], [40, 80], [50, 80], [50, 100], [60, 100], [60, 120]];
const FORCES = [200, 300, 400, 500, 600, 800, 1000, 1200, 1500, 2000, 2500, 3000, 4000, 5000, 6000, 8000];
const LONG = [400, 500, 600, 800, 1000, 1200, 1500, 2000];

// ---- figures
const tete = (x, y, a, c = '#10182b') => `<path class="a" style="fill:${c}" transform="translate(${x} ${y}) rotate(${a})" d="M0 0L-9 3.4V-3.4z"/>`;
const coteH = (x1, x2, y, s) => tr(`M${x1} ${y}H${x2}`, 't') + tete(x2, y, 0) + tete(x1, y, 180) + t((x1 + x2) / 2, y + 16, s, 'middle', 'b');
const coteV = (x, y1, y2, s) => tr(`M${x} ${y1}V${y2}`, 't') + tete(x, y2, 90) + tete(x, y1, -90) + t(x + 8, (y1 + y2) / 2 + 5, s, 'start', 'b');
const section = s => {
  const cx = 92, cy = 86;
  let b = fl(cx, 4, cx, 24, H, 2.4);
  if (s.k === 'rect' || s.k === 'carre') {
    const L = s.b, h = s.h, k = 104 / Math.max(L, h), w = L * k / 2, z = h * k / 2;
    b += tr(`M${cx - w} ${cy - z}h${2 * w}v${2 * z}h${-2 * w}z` + (s.e ? `M${cx - w + s.e * k} ${cy - z + s.e * k}v${2 * z - 2 * s.e * k}h${2 * w - 2 * s.e * k}v${-2 * z + 2 * s.e * k}z` : ''), 'h', 'fill-rule:evenodd');
    b += tr(`M${cx - w} ${cy - z}h${2 * w}v${2 * z}h${-2 * w}z`, 'v');
    if (s.e) b += tr(`M${cx - w + s.e * k} ${cy - z + s.e * k}h${2 * w - 2 * s.e * k}v${2 * z - 2 * s.e * k}h${-2 * w + 2 * s.e * k}z`, 'v');
    b += tr(`M${cx - w} ${cy + z + 4}v22M${cx + w} ${cy + z + 4}v22M${cx + w + 4} ${cy - z}h22M${cx + w + 4} ${cy + z}h22`, 't');
    b += coteH(cx - w, cx + w, cy + z + 20, s.e ? `${L}` : `b = ${L}`) + coteV(cx + w + 20, cy - z, cy + z, s.e ? `${h}` : `h = ${h}`);
    if (s.e) b += t(cx, cy + 5, `ép. ${s.e}`, 'middle', 'b');
  } else {
    const R = 52, ri = s.di ? R * s.di / s.d : 0, c = q => `M${cx - q} ${cy}a${q} ${q} 0 1 0 ${2 * q} 0a${q} ${q} 0 1 0 ${-2 * q} 0z`;
    b += tr(c(R) + (ri ? c(ri) : ''), 'h', 'fill-rule:evenodd') + tr(c(R), 'v') + (ri ? tr(c(ri), 'v') : '');
    b += tr(`M${cx - R - 8} ${cy}h${2 * R + 16}M${cx} ${cy - R - 8}v${2 * R + 16}`, 'x');
    b += tr(`M${cx - R} ${cy + 6}v68M${cx + R} ${cy + 6}v68`, 't') + coteH(cx - R, cx + R, cy + R + 16, `Ø${s.d}`);
    if (ri) b += tr(`M${cx + ri * .707} ${cy - ri * .707}L${cx + 60} ${cy - 44}h12`, 't') + t(cx + 76, cy - 39, `Ø${s.di}`, 'start', 'b');
  }
  return svg(214, 186, b, 'Section de la poutre, cotée en mm').replace('dwg bm', 'dwg bm coupe');
};
const poutre = o => { const [h, b] = PO.beam({ ...o, show: '' }); return svg(440, h, b, 'Schéma de la poutre et de ses charges'); };
// arbre entre deux paliers, avec une roue ou un pignon au milieu
const arbre = (F, C, L, d, roue) => {
  const pal = x => [44, 84].map(y => tr(`M${x - 11} ${y - 11}h22v22h-22zM${x - 11} ${y - 11}l22 22M${x + 11} ${y - 11}l-22 22`, 's')).join('');
  return svg(440, 172, tr('M44 53H396V75H44z', 'v', 'fill:#fff') + tr('M24 64H424', 'x') + pal(78) + pal(362) + tr('M208 22h24v84h-24z', 'v', 'fill:#e3ebfb')
    + (roue ? tr('M208 30h24M208 98h24', 'x') : '') + fl(220, -2, 220, 20, H, 2.6) + t(232, 14, F, 'start', 'b')
    + tr('M410 42A9 23 0 1 1 409 87', 's', `stroke:${B};stroke-width:2.4`) + tete(407, 87.5, 165, B) + t(436, 34, C, 'end', 'b')
    + tr('M78 100v34M362 100v34', 't') + coteH(78, 362, 128, lg(L)) + t(136, 48, `Ø${d}`, 'middle', 'b') + (roue ? t(238, 116, roue, 'start', 'b') : ''), 'Arbre entre deux paliers');
};
// potence : poutre articulée au mur et tirant incliné
const potence = (P, L, a) => {
  const w = Math.min(262, 150 / Math.tan(a * Math.PI / 180)), h = w * Math.tan(a * Math.PI / 180), x = 60, y = 176, m = x + w / 2;
  return svg(440, 232, tr(`M${x} 8V212`, 'v') + tr(Array.from({ length: 13 }, (_, i) => `M${x} ${12 + i * 16}l-11 11`).join(''), 't')
    + tr(`M${x} ${y}H${x + w}`, 'v', 'stroke-width:7') + tr(`M${x} ${y - h}L${x + w} ${y}`, 'v', `stroke:${B};stroke-width:3`)
    + [[x, y], [x, y - h], [x + w, y]].map(([p, q]) => `<circle class="v w" cx="${p}" cy="${q}" r="5"/>`).join('')
    + fl(m, y - 48, m, y - 6, H, 2.6) + t(m - 10, y - 30, P, 'end', 'b') + tr(`M${x + w - 46} ${y}A46 46 0 0 1 ${x + w - 46 * Math.cos(a * Math.PI / 180)} ${y - 46 * Math.sin(a * Math.PI / 180)}`, 't')
    + t(x + w - 54, y - 11, a + '°', 'end', 'b') + t(x + w + 12, y + 6, 'B', 'start', 'b') + t(x + 12, y + 22, 'A', 'start', 'b') + t(m + 26, y - h / 2 - 14, 'tirant', 'start', 'b')
    + coteH(x, x + w, 204, lg(L)), 'Potence : poutre horizontale tenue par un tirant');
};

// ---- les quatre cas de base
const CAS4 = {
  F2: { n: 'force au milieu de deux appuis', l: 'F', f: '{F·L|4}', M: (F, L) => F * L / 4, c: (F, L) => `{${nb(F)} × ${nb(L)}|4}`, i: 'Force au milieu de deux appuis : M = {F·L|4}, avec L en mm.', o: L => ({ L, sup: [[0, 'a'], [L, 'a']], P: [[L / 2, 1]] }),
    e: (F, L) => [[F * L / 8, 'Diviser par 8, c\'est pour une charge répartie (q·L²/8). Avec une force au milieu, on divise par 4.'], [F * L / 2, 'Chaque appui prend F/2, mais le bras de levier est L/2 : F/2 × L/2 = F·L/4.'], [F * L, 'F·L, c\'est la console, tenue d\'un seul côté. Ici il y a deux appuis.']],
    fl: (F, L, E, I) => F * L ** 3 / (48 * E * I), ff: '{F·L³|48·E·I}', fc: (F, L, E, I) => `{${nb(F)} × ${nb(L)}³|48 × ${nb(E)} × ${nb(I)}}` },
  Q2: { n: 'charge répartie sur deux appuis', l: 'q', f: '{q·L²|8}', M: (q, L) => q * L * L / 8, c: (q, L) => `{${nb(q)} × ${nb(L)}²|8}`, i: 'Charge répartie sur deux appuis : M = {q·L²|8}. Astuce : 1 kN/m = 1 N/mm.', o: L => ({ L, sup: [[0, 'a'], [L, 'a']], q: [[0, L, 1, 1]] }),
    e: (q, L) => [[q * L * L / 4, 'Diviser par 4, c\'est pour une force seule au milieu. Charge répartie : on divise par 8.'], [q * L * L / 2, 'q·L²/2, c\'est la console. Ici il y a deux appuis.'], [q * L * L / 12, 'q·L²/12, c\'est la poutre encastrée des deux côtés.'], [q * L / 8, 'Il manque un L : la portée est au carré.']],
    fl: (q, L, E, I) => 5 * q * L ** 4 / (384 * E * I), ff: '{5·q·L⁴|384·E·I}', fc: (q, L, E, I) => `{5 × ${nb(q)} × ${nb(L)}⁴|384 × ${nb(E)} × ${nb(I)}}` },
  F1: { n: 'force au bout d\'une console', l: 'F', f: 'F·L', M: (F, L) => F * L, c: (F, L) => `${nb(F)} × ${nb(L)}`, i: 'Force au bout d\'une console : M = F·L, au mur.', o: L => ({ L, sup: [[0, 'e']], P: [[L, 1]] }),
    e: (F, L) => [[F * L / 4, 'F·L/4, c\'est avec deux appuis. Ici un seul côté tient tout : M = F·L.'], [F * L / 2, 'Tout le bras de levier compte : la force est à L du mur, pas à L/2.']],
    fl: (F, L, E, I) => F * L ** 3 / (3 * E * I), ff: '{F·L³|3·E·I}', fc: (F, L, E, I) => `{${nb(F)} × ${nb(L)}³|3 × ${nb(E)} × ${nb(I)}}` },
  Q1: { n: 'charge répartie sur une console', l: 'q', f: '{q·L²|2}', M: (q, L) => q * L * L / 2, c: (q, L) => `{${nb(q)} × ${nb(L)}²|2}`, i: 'Charge répartie sur une console : la résultante q·L passe à L/2 du mur, donc M = {q·L²|2}. Astuce : 1 kN/m = 1 N/mm.', o: L => ({ L, sup: [[0, 'e']], q: [[0, L, 1, 1]] }),
    e: (q, L) => [[q * L * L, 'La résultante q·L ne passe pas au bout, mais au milieu : à L/2 du mur.'], [q * L * L / 8, 'q·L²/8, c\'est avec deux appuis. Ici un seul côté tient tout.'], [q * L / 2, 'Il manque un L : q·L donne la charge totale, à multiplier encore par L/2.']],
    fl: (q, L, E, I) => q * L ** 4 / (8 * E * I), ff: '{q·L⁴|8·E·I}', fc: (q, L, E, I) => `{${nb(q)} × ${nb(L)}⁴|8 × ${nb(E)} × ${nb(I)}}` }
};
const DECOR = {
  F2: ['Une traverse porte un moteur suspendu en son milieu.', 'Une barre posée sur deux tréteaux reçoit une caisse en son milieu.', 'Un barreau de levage soulève une pièce accrochée en son milieu.', 'Un vérin appuie au milieu d\'une barre posée sur deux appuis.', 'Un palan est arrêté au milieu d\'un rail posé sur deux appuis.'],
  Q2: ['Une étagère posée sur deux appuis est chargée sur toute sa longueur.', 'Un chemin de câbles repose sur deux appuis et porte une charge régulière.', 'Une poutre de plancher reprend la même charge sur chaque mètre.', 'Une glissière posée sur deux appuis porte des pièces sur toute sa longueur.'],
  F1: ['Un bras scellé dans un mur porte une charge à son extrémité.', 'Un support soudé à un bâti reçoit une force au bout.', 'Un levier bloqué d\'un côté est poussé à l\'autre bout.', 'Une barre encastrée dans un poteau soulève une charge à son extrémité.'],
  Q1: ['Une console encastrée au mur est chargée sur toute sa longueur.', 'Un auvent encastré porte la même charge sur chaque mètre.', 'Une plateforme encastrée d\'un côté porte une charge régulière.']
};
const val = (k, x) => CAS4[k].l === 'F' ? 'F = ' + ef(x) : `q = ${nb(x)} kN/m`;
const schema = (k, x, L) => { const o = CAS4[k].o(L), s = val(k, x); return poutre({ ...o, tx: [k === 'F1' ? [L, -30, s, 'end'] : k === 'F2' ? [L / 2, -30, s, 'start'] : [L / 2, -34, s]], dim: [[0, L, lg(L)]] }); };

// ---- étapes communes
const eM = (k, x, L, q = 'Moment maximal') => ({ k: 'M', q, s: 'M', u: 'N·mm', v: CAS4[k].M(x, L), i: CAS4[k].i, d: `M = ${CAS4[k].c(x, L)}`, e: CAS4[k].e(x, L) });
const eW = (b, h) => ({ q: 'Module de flexion de la section', s: 'W', u: 'mm³', v: b * h * h / 6, i: 'Rectangle plein : W = {b·h²|6}. h est la hauteur, dans le sens de la charge.', d: `W = {${b} × ${h}²|6}`,
  e: [[b * h ** 3 / 12, 'Ça, c\'est I, en mm⁴. Pour W, divise encore par h/2, ou prends directement b·h²/6.'], [h * b * b / 6, 'Tu as échangé b et h. C\'est la hauteur, dans le sens de la charge, qui est au carré.'], [b * h * h / 12, 'On divise par 6. Le 12, c\'est dans I = b·h³/12.'], [b * h / 6, 'Il manque un carré : la hauteur compte deux fois.'], [b * h, 'Ça, c\'est l\'aire S. En flexion, on a besoin de W = b·h²/6.']] });
const eSig = (M, W, q = 'Contrainte de flexion', s = 'σ') => ({ q, s, u: 'MPa', v: M / W, i: 'σ = {M|W}. Des N·mm divisés par des mm³ donnent des N/mm², donc des MPa.', d: `${s} = {${nb(M)}|${nb(W)}}`, e: [[W / M, 'C\'est l\'inverse : le moment divisé par W.']] });
const eS = (Re, sg) => ({ q: 'Coefficient de sécurité', s: 's', u: '', v: Re / sg, i: 's = {Re|σ} : la limite du matériau divisée par ta contrainte.', d: `s = {${Re}|${nb(sg)}}`, e: [[sg / Re, 'C\'est l\'inverse : la limite Re divisée par ta contrainte.'], [Re - sg, 'On ne soustrait pas : on divise Re par la contrainte.']] });
const eclair = (q, o, r, d) => ({ eclair: 1, q, o, r, m: o.map(() => ''), i: 'Regarde comment cette grandeur entre dans la formule : à quelle puissance, en haut ou en bas ?', d });
const choixCas = k => { const l = Object.keys(CAS4); return { q: 'Quelle formule donne le moment maximal ?', o: l.map(x => 'M = ' + CAS4[x].f), r: l.indexOf(k), m: l.map(x => `Ça, c'est une ${CAS4[x].n}.`), i: 'Deux questions : combien d\'appuis, et force seule ou charge sur toute la longueur ?', d: `C'est une ${CAS4[k].n} : M = ${CAS4[k].f}.` }; };
const verdict = (k, quoi = 'Il faut augmenter la section, d\'abord la hauteur.') => k < 1 ? 's est inférieur à 1 : la pièce se déforme pour de bon. ' + quoi : k < 1.5 ? 'Ça tient, mais de peu. En mécanique générale, on vise souvent au moins 1,5 à 2.' : k < 4 ? 'Ça tient, avec une marge correcte.' : 'Ça tient très largement. On pourrait alléger la section.';
const maj = s => s[0].toUpperCase() + s.slice(1);
const mat = m => `${maj(m[0])}, Re = ${m[1]} MPa`;

// questions éclair, sans calcul : c'est le style des QCM
const FOIS = ['multipliée par 2', 'multipliée par 4', 'multipliée par 8', 'inchangée'], DIV = ['divisée par 2', 'divisée par 4', 'divisée par 8', 'inchangée'];
const ec1 = (r, k, b, h) => r.de([
  () => eclair('Tu doubles la hauteur h. La contrainte est…', DIV, 1, 'W contient h² : deux fois plus haut, W est quatre fois plus grand.'),
  () => eclair('Tu doubles la largeur b. La contrainte est…', DIV, 0, 'W contient b, sans carré : deux fois plus large, W double.'),
  () => eclair('Tu doubles la portée L. La contrainte est…', FOIS, CAS4[k].l === 'F' ? 0 : 1, CAS4[k].l === 'F' ? 'M contient L, sans carré : le moment double.' : 'M contient L² : le moment est multiplié par 4.'),
  () => eclair('Tu remplaces l\'acier S235 par du S355. La contrainte est…', ['inchangée', 'divisée par 1,5', 'multipliée par 1,5', 'divisée par 2'], 0, 'La contrainte dépend de l\'effort et de la section, pas de la nuance. C\'est s qui augmente.'),
  () => eclair('Tu poses la barre à plat au lieu de sur chant. La contrainte est…', [`multipliée par ${nb(h / b, 2)}`, 'inchangée', `divisée par ${nb(h / b, 2)}`, `multipliée par ${nb((h / b) ** 2, 2)}`], 0, `W passe de {b·h²|6} à {h·b²|6} : il est divisé par h/b = ${nb(h / b, 2)}.`)
])();
const ecSection = r => r.de([
  () => eclair('À masse égale, quelle section résiste le mieux en flexion ?', ['Le tube, car la matière est loin du centre', 'Le rond plein, car il n\'a pas de vide', 'Les deux pareil, car la masse est la même', 'Le carré plein, car ses coins travaillent'], 0, 'La fibre neutre ne travaille presque pas. On éloigne la matière du centre : tubes et profilés en I.'),
  () => eclair('Tu doubles le diamètre d\'un rond plein. Son module W est…', ['multiplié par 2', 'multiplié par 4', 'multiplié par 8', 'multiplié par 16'], 2, 'W contient d³ : 2³ = 8. C\'est I, avec d⁴, qui est multiplié par 16.'),
  () => eclair('Tu perces au centre d\'un rond un trou deux fois plus petit que lui. Son I perd environ…', ['6 %', '25 %', '50 %', '12,5 %'], 0, 'I dépend de d⁴ : le trou enlève (1/2)⁴ = 1/16, soit 6 %. Mais la masse baisse de 25 %.'),
  () => eclair('En flexion simple, où la contrainte est-elle nulle ?', ['Au centre de la section', 'Sur le bord du haut', 'Sur le bord du bas', 'Nulle part'], 0, 'C\'est la fibre neutre : au-dessus ça se comprime, en dessous ça s\'étire.'),
  () => eclair('Pour un même rond plein, le moment quadratique polaire I₀ (torsion) vaut…', ['2 × I', 'I', 'I/2', '4 × I'], 0, 'I₀ = π·d⁴/32 et I = π·d⁴/64. C\'est pour ça qu\'on lit 16 en torsion et 32 en flexion.')
])();

// ---- niveaux
const n1 = r => { const bon = marge(r); return tirer(() => {
  const [b, h] = r.de(RECT), L = r.de(LONG), F = r.de(FORCES), m = r.de([MAT.s235, MAT.s235, MAT.s355, MAT.alu]), M = F * L / 4, W = b * h * h / 6, s = M / W, k = m[1] / s;
  return bon(k) && { txt: r.de(DECOR.F2), don: [val('F2', F), `Portée L = ${lg(L)}`, `Section ${b} × ${h} mm, posée sur chant`, mat(m)], fig: schema('F2', F, L), sec: section({ k: 'rect', b, h }), mo: { ...CAS4.F2.o(L), P: [[L / 2, F]] }, et: [eM('F2', F, L), eW(b, h), eSig(M, W), eS(m[1], s), ec1(r, 'F2', b, h)], fin: verdict(k) };
}); };

const n2 = r => { const bon = marge(r), k0 = r.de(['Q2', 'F1', 'Q1', 'Q2', 'F1', 'Q1', 'F2']); return tirer(() => {
  const c = CAS4[k0], [b, h] = r.de(RECT), L = r.de(k0[1] === '1' ? [300, 400, 500, 600, 800, 1000, 1200] : [800, 1000, 1200, 1500, 2000, 2500, 3000]), x = c.l === 'F' ? r.de(FORCES) : r.de([.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10, 12]), m = r.de([MAT.s235, MAT.s235, MAT.s355, MAT.alu]), M = c.M(x, L), W = b * h * h / 6, s = M / W, k = m[1] / s;
  const o = c.o(L);
  return bon(k) && { txt: r.de(DECOR[k0]), don: [val(k0, x), `Longueur L = ${lg(L)}`, `Section ${b} × ${h} mm, posée sur chant`, mat(m)], fig: schema(k0, x, L), sec: section({ k: 'rect', b, h }), mo: c.l === 'F' ? { ...o, P: [[o.P[0][0], x]] } : { ...o, q: [[0, L, x, x]] }, et: [choixCas(k0), eM(k0, x, L), eW(b, h), eSig(M, W), eS(m[1], s), ec1(r, k0, b, h)], fin: verdict(k) };
}); };

const n3 = r => { const bon = marge(r); return tirer(() => {
  const [b, h] = r.de(RECT), L = r.de([600, 800, 1000, 1200, 1500, 2000]), a = L * r.de([1 / 4, .3, 1 / 3, .4, .6, 2 / 3, .7, 3 / 4]), F = r.de(FORCES), m = r.de([MAT.s235, MAT.s355, MAT.alu]), c = L - a, A = F * c / L, Bb = F * a / L, M = A * a, W = b * h * h / 6, s = M / W, k = m[1] / s;
  if (Math.abs(a - Math.round(a)) > 1e-6 || Math.abs(A - Math.round(A)) > 1e-6 || !bon(k)) return;
  const pres = 'L\'appui le plus proche de la force porte le plus.';
  return { txt: r.de(['Un palan s\'est arrêté loin du milieu du rail.', 'Une machine est posée plus près d\'un appui que de l\'autre.', 'Une poulie, montée hors du milieu, tire sur la barre qui la porte.']), don: ['F = ' + ef(F), `a = ${lg(a)} et b = ${lg(c)}`, `Section ${b} × ${h} mm, posée sur chant`, mat(m)],
    fig: poutre({ L, sup: [[0, 'a'], [L, 'a']], P: [[a, 1]], tx: [[a, -30, 'F = ' + ef(F), a > L / 2 ? 'end' : 'start'], [0, -12, 'A'], [L, -12, 'B']], dim: [[0, a, 'a = ' + lg(a)], [a, L, 'b = ' + lg(c)]] }), sec: section({ k: 'rect', b, h }), mo: { L, sup: [[0, 'a'], [L, 'a']], P: [[a, F]] },
    et: [{ k: 'RA', q: 'Réaction à l\'appui A', s: 'R<sub>A</sub>', u: 'N', v: A, i: 'Moments par rapport à B : R<sub>A</sub> × L = F × b, donc R<sub>A</sub> = {F·b|L}.', d: `R<sub>A</sub> = {${nb(F)} × ${nb(c)}|${nb(L)}}`, e: [[Bb, 'Tu as calculé l\'appui B. Pour A, le bras de levier est b, la distance entre F et B. ' + pres], [F / 2, 'F/2, c\'est quand la force est au milieu. Ici elle est décalée.']] },
      { k: 'RB', q: 'Réaction à l\'appui B', s: 'R<sub>B</sub>', u: 'N', v: Bb, i: 'Les deux réactions équilibrent F : R<sub>B</sub> = F − R<sub>A</sub>.', d: `R<sub>B</sub> = ${nb(F)} − ${nb(A)}`, e: [[A, 'C\'est encore l\'appui A. R<sub>A</sub> + R<sub>B</sub> doit faire F.'], [F / 2, 'F/2, c\'est quand la force est au milieu.']] },
      { k: 'M', q: 'Moment maximal, sous la force', s: 'M', u: 'N·mm', v: M, i: 'Sous la force, en regardant à gauche : M = R<sub>A</sub> × a.', d: `M = ${nb(A)} × ${nb(a)}`, e: [[F * L / 4, 'F·L/4 ne marche que si la force est au milieu. Ici, M = R<sub>A</sub> × a.'], [F * a, 'À gauche de la force, la seule action est R<sub>A</sub>, pas F.'], [Bb * a, 'Mauvais couple : c\'est R<sub>A</sub> × a, ou R<sub>B</sub> × b.'], [F * c, 'À droite de la force, la seule action est R<sub>B</sub>, pas F.']] },
      eW(b, h), eSig(M, W), eS(m[1], s)], fin: verdict(k) };
}); };

// sections rondes et creuses
const eI = s => s.k === 'rond' && !s.di ? { I: Math.PI * s.d ** 4 / 64, y: s.d / 2, i: 'Rond plein : I = {π·d⁴|64}.', d: `I = {π × ${s.d}⁴|64}`, e: [[Math.PI * s.d ** 4 / 32, 'Diviser par 32, c\'est I₀, pour la torsion. En flexion, on divise par 64.'], [Math.PI * s.d ** 3 / 32, 'Ça, c\'est déjà W. On te demande d\'abord I, avec d⁴.'], [Math.PI * (s.d / 2) ** 4 / 64, 'Tu as pris le rayon. Avec 64, il faut le diamètre.']], yn: `${s.d}/2` }
  : s.k === 'rond' ? { I: Math.PI * (s.d ** 4 - s.di ** 4) / 64, y: s.d / 2, i: 'Tube rond : I = {π·(D⁴ − d⁴)|64}. On enlève le I du trou.', d: `I = {π × (${s.d}⁴ − ${s.di}⁴)|64}`, e: [[Math.PI * (s.d - s.di) ** 4 / 64, 'On soustrait les puissances quatre, pas les diamètres : D⁴ − d⁴.'], [Math.PI * s.d ** 4 / 64, 'Tu as oublié d\'enlever le trou.'], [Math.PI * (s.d ** 4 - s.di ** 4) / 32, 'Diviser par 32, c\'est I₀, pour la torsion. En flexion, on divise par 64.']], yn: `${s.d}/2` }
  : { I: (s.b ** 4 - (s.b - 2 * s.e) ** 4) / 12, y: s.b / 2, i: 'Tube carré : I = {a⁴ − c⁴|12}, avec c le côté du vide, a − 2 épaisseurs.', d: `I = {${s.b}⁴ − ${s.b - 2 * s.e}⁴|12}`, e: [[(s.b ** 4 - (s.b - s.e) ** 4) / 12, 'L\'épaisseur compte des deux côtés : le vide fait a − 2 épaisseurs.'], [s.b ** 4 / 12, 'Tu as oublié d\'enlever le vide.'], [(2 * s.e) ** 4 / 12, 'On soustrait les puissances quatre, pas les côtés.']], yn: `${s.b}/2` };
const CREUX = [...[16, 20, 25, 30, 35, 40, 50].map(d => ({ k: 'rond', d })), ...[[30, 24], [40, 32], [40, 30], [50, 40], [60, 50], [60, 48], [80, 70]].map(([d, di]) => ({ k: 'rond', d, di })), ...[[30, 3], [40, 3], [40, 4], [50, 4], [60, 4], [60, 5], [80, 5], [100, 5]].map(([b, e]) => ({ k: 'carre', b, h: b, e }))];
const nomS = s => s.k === 'carre' ? `Tube carré ${s.b} × ${s.b} mm, épaisseur ${s.e} mm` : s.di ? `Tube rond Ø${s.d}, trou Ø${s.di}` : `Rond plein Ø${s.d}`;
const n4 = r => { const bon = marge(r), k0 = r.de(['F2', 'F1', 'Q2', 'Q1']), forme = r.de(['plein', 'tube', 'carre']); return tirer(() => {
  const c = CAS4[k0], s0 = r.de(CREUX.filter(s => forme === 'carre' ? s.k === 'carre' : forme === 'tube' ? s.di : s.k === 'rond' && !s.di)), L = r.de(k0[1] === '1' ? [200, 300, 400, 500, 600, 800] : [500, 600, 800, 1000, 1200, 1500, 2000]), x = c.l === 'F' ? r.de(FORCES) : r.de([.5, 1, 1.5, 2, 3, 4, 5, 6, 8, 10]), m = r.de([MAT.s235, MAT.s355, MAT.alu]), z = eI(s0), W = z.I / z.y, M = c.M(x, L), s = M / W, k = m[1] / s, o = c.o(L);
  return bon(k) && { txt: r.de(DECOR[k0]), don: [val(k0, x), `Longueur L = ${lg(L)}`, nomS(s0), mat(m)], fig: schema(k0, x, L), sec: section(s0), mo: c.l === 'F' ? { ...o, P: [[o.P[0][0], x]] } : { ...o, q: [[0, L, x, x]] },
    et: [eM(k0, x, L), { q: 'Moment quadratique de la section', s: 'I', u: 'mm⁴', v: z.I, i: z.i, d: z.d, e: z.e },
      { q: 'Module de flexion', s: 'W', u: 'mm³', v: W, i: 'W = {I|y}, avec y la distance du centre au bord, donc la moitié de la hauteur.', d: `W = {${nb(z.I)}|${z.yn}}`, e: [[z.I / (2 * z.y), 'On divise par la demi-hauteur, pas par la hauteur entière.'], ...(s0.di ? [[Math.PI * (s0.d ** 3 - s0.di ** 3) / 32, 'On ne soustrait pas des W. On calcule I du tube, puis on divise par D/2.']] : [])] },
      eSig(M, W), eS(m[1], s), ecSection(r)], fin: verdict(k, 'Il faut une section plus grande.') };
}); };

const n5 = r => { const bon = marge(r), tire = r() < .65, donne = r() < .4; return tirer(() => {
  const [b, h] = r.de(RECT), L = r.de(tire ? [400, 500, 600, 800, 1000] : [300, 400, 500, 600]), S = b * h, Pp = r.de(FORCES), M = donne ? r.de([80, 100, 120, 150, 200, 250, 300, 400, 500, 600, 800]) * 1000 : Pp * L / 4, F = r.de([2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50]) * 1000, m = r.de([MAT.s235, MAT.s355]), W = b * h * h / 6, sF = (tire ? 1 : -1) * F / S, sM = M / W, bas = sF + sM, haut = sF - sM, mx = Math.max(Math.abs(bas), Math.abs(haut)), k = m[1] / mx;
  if (!bon(k) || Math.abs(sF) < 8 || sM < 15 || Math.min(Math.abs(bas), Math.abs(haut)) < 6) return;
  const g = tire ? '' : '−', ab = .02 * mx;
  return { txt: tire ? 'Une barre plie sous une charge, et on tire dessus par les deux bouts.' : 'Une barre courte plie sous une charge, et on la pousse par les deux bouts.', don: [`${tire ? 'Traction' : 'Compression'} F = ${ef(F)}`, donne ? `Moment maximal M = ${nb(M / 1000)} N·m` : `Force P = ${ef(Pp)} au milieu`, `Portée ${lg(L)}`, `Section ${b} × ${h} mm, posée sur chant`, mat(m)],
    fig: poutre({ L, sup: [[0, 'a'], [L, 'a']], P: [[L / 2, 1]], ax: tire ? 1 : -1, tx: [[L / 2, -30, donne ? 'charge' : 'P = ' + ef(Pp), 'start']], dim: [[0, L, lg(L)]] }), sec: section({ k: 'rect', b, h }), mo: donne ? null : { L, sup: [[0, 'a'], [L, 'a']], P: [[L / 2, Pp]] },
    et: [{ q: `Contrainte due à l'effort F (${tire ? 'traction, positive' : 'compression, négative'})`, s: 'σ<sub>F</sub>', u: 'MPa', v: sF, sg: 1, i: `σ = {F|S}, avec S = b × h. 1 kN = 1 000 N.${tire ? '' : ' En compression, mets un signe moins.'}`, d: `σ<sub>F</sub> = ${g}{${nb(F)}|${b} × ${h}}`, e: [[F / W, 'F se divise par l\'aire S. W, c\'est pour le moment.']] },
      ...(donne ? [] : [{ ...eM('F2', Pp, L), i: 'Force P au milieu de deux appuis : M = {P·L|4}.' }]), eW(b, h), { ...eSig(M, W, 'Contrainte due à la flexion', 'σ<sub>M</sub>'), i: `σ = {M|W}, avec M en N·mm.${donne ? ' 1 N·m = 1 000 N·mm.' : ''}` },
      { q: 'Contrainte totale en bas', s: 'σ<sub>bas</sub>', u: 'MPa', v: bas, sg: 1, ab, i: 'La charge pousse vers le bas : la fibre du bas s\'étire. Donc σ<sub>bas</sub> = σ<sub>F</sub> + σ<sub>M</sub>, avec les signes.', d: `σ<sub>bas</sub> = ${nb(sF)} + ${nb(sM)}`, e: [[haut, 'Ça, c\'est la fibre du haut. En bas, la flexion étire : on ajoute σ<sub>M</sub>.'], [Math.abs(sF) + sM, 'F comprime la barre : sa contrainte est négative.']] },
      { q: 'Contrainte totale en haut', s: 'σ<sub>haut</sub>', u: 'MPa', v: haut, sg: 1, ab, i: 'En haut, la flexion comprime : σ<sub>haut</sub> = σ<sub>F</sub> − σ<sub>M</sub>.', d: `σ<sub>haut</sub> = ${nb(sF)} − ${nb(sM)}`, e: [[bas, 'Ça, c\'est la fibre du bas. En haut, la flexion comprime : on retranche σ<sub>M</sub>.']] },
      { ...eS(m[1], mx), i: 'Prends la plus grande des deux contraintes, sans son signe, puis s = {Re|σ}.', e: [[m[1] / Math.min(Math.abs(bas), Math.abs(haut)), 'Tu as pris la contrainte la plus faible. C\'est la plus forte qui décide.'], [mx / m[1], 'C\'est l\'inverse : la limite Re divisée par ta contrainte.']] }],
    fin: verdict(k) + ` Ici, la ${tire ? 'traction aggrave le bas' : 'compression aggrave le haut'}.` };
}); };

const n6 = r => { const bon = marge(r), v = r.de(['Fq', 'FF', 'cons', 'deux']); return tirer(() => {
  const [b, h] = r.de(RECT), m = r.de([MAT.s235, MAT.s355]), W = b * h * h / 6, base = [`Section ${b} × ${h} mm, posée sur chant`, mat(m)], sec = section({ k: 'rect', b, h }), F = r.de(FORCES), q = r.de([.5, 1, 1.5, 2, 3, 4, 5, 6]);
  const suite = M => { const s = M / W; return [eW(b, h), eSig(M, W), eS(m[1], s)]; }, ok = M => bon(m[1] / (M / W)), fin = M => verdict(m[1] / (M / W));
  if (v === 'Fq' || v === 'cons') {
    const c = v === 'cons', L = r.de(c ? [400, 500, 600, 800, 1000] : [1000, 1200, 1500, 2000, 2500, 3000]), A = c ? 'F1' : 'F2', Z = c ? 'Q1' : 'Q2', M1 = CAS4[A].M(F, L), M2 = CAS4[Z].M(q, L), M = M1 + M2;
    if (!ok(M) || M1 / M2 > 6 || M2 / M1 > 6) return;
    return { txt: c ? 'Une console porte une charge sur toute sa longueur, plus une force au bout.' : 'Une poutre de plancher porte sa charge régulière, plus une machine posée au milieu.', don: ['F = ' + ef(F), `q = ${nb(q)} kN/m`, `L = ${lg(L)}`, ...base], sec, mo: c ? { L, sup: [[0, 'e']], P: [[L, F]], q: [[0, L, q, q]] } : { L, sup: [[0, 'a'], [L, 'a']], P: [[L / 2, F]], q: [[0, L, q, q]] },
      fig: poutre({ L, sup: c ? [[0, 'e']] : [[0, 'a'], [L, 'a']], P: [[c ? L : L / 2, 1]], q: [[0, L, .62, .62]], tx: [[c ? L : L / 2, -38, 'F = ' + ef(F), c ? 'end' : 'start'], [L * (c ? .28 : .2), -34, `q = ${nb(q)} kN/m`]], dim: [[0, L, lg(L)]] }),
      et: [{ ...eM(A, F, L, 'Moment dû à la force F seule'), k: '', s: 'M<sub>F</sub>', d: `M<sub>F</sub> = ${CAS4[A].c(F, L)}` }, { ...eM(Z, q, L, 'Moment dû à la charge q seule'), k: '', s: 'M<sub>q</sub>', d: `M<sub>q</sub> = ${CAS4[Z].c(q, L)}` },
        { k: 'M', q: 'Moment maximal total', s: 'M', u: 'N·mm', v: M, i: `Superposition : les deux moments sont maximaux au même endroit, ${c ? 'au mur' : 'au milieu'}. On les ajoute.`, d: `M = ${nb(M1)} + ${nb(M2)}`, e: [[Math.abs(M1 - M2), 'Les deux charges poussent dans le même sens : les moments s\'ajoutent.'], [Math.max(M1, M2), 'Il faut les deux effets : ajoute-les.']] }, ...suite(M)], fin: fin(M) };
  }
  if (v === 'FF') {
    const L = r.de([1000, 1200, 1500, 2000]), a = L * r.de([.2, .25, .3, 1 / 3]), M = F * a;
    if (Math.abs(a - Math.round(a)) > 1e-6 || !ok(M)) return;
    return { txt: 'Deux charges égales sont posées à la même distance de chaque appui.', don: [`Deux forces F = ${ef(F)}`, `a = ${lg(a)} de chaque appui`, `L = ${lg(L)}`, ...base], sec, mo: { L, sup: [[0, 'a'], [L, 'a']], P: [[a, F], [L - a, F]] },
      fig: poutre({ L, sup: [[0, 'a'], [L, 'a']], P: [[a, 1], [L - a, 1]], tx: [[a, -30, 'F', 'start'], [L - a, -30, 'F', 'end']], dim: [[0, a, 'a'], [L - a, L, 'a']] }),
      et: [{ k: 'RA', q: 'Réaction à chaque appui', s: 'R', u: 'N', v: F, i: 'Tout est symétrique : deux forces, deux appuis.', d: `R = {2 × ${nb(F)}|2}`, e: [[F / 2, 'Il y a deux forces F. Au total 2·F, donc F par appui.'], [2 * F, 'Ça, c\'est la charge totale. Elle se partage entre les deux appuis.']] },
        { q: 'Entre les deux forces, l\'effort tranchant T vaut…', o: ['0', 'F', '{F|2}', '2·F'], r: 0, m: ['', 'À gauche de la première force, oui. Après elle, T = R − F.', 'T = R − F, et R vaut F.', 'T ne dépasse jamais la réaction, qui vaut F.'], i: 'Coupe entre les deux forces et regarde à gauche : R vers le haut, F vers le bas.', d: 'T = R − F = 0 : la partie centrale est en flexion pure.' },
        { k: 'M', q: 'Moment maximal', s: 'M', u: 'N·mm', v: M, i: 'Entre les forces, le moment est constant : M = F × a.', d: `M = ${nb(F)} × ${nb(a)}`, e: [[F * L / 4, 'F·L/4, c\'est pour une seule force au milieu. Ici, M = R × a = F·a.'], [2 * F * a, 'Le bras a se multiplie par la réaction d\'un seul appui, F.'], [F * L / 2, 'Prends la distance a entre l\'appui et la force, pas la demi-portée.']] }, ...suite(M)], fin: fin(M) };
  }
  const L = r.de([1000, 1200, 1500, 2000]), [u, w] = r.de([[.2, .6], [.25, .5], [.25, .75], [.3, .7], [.4, .8], [.3, .6], [.2, .7]]), a = L * u, c = L * w, F2 = r.de(FORCES), A = (F * (L - a) + F2 * (L - c)) / L, Bb = F + F2 - A, M1 = A * a, M2 = Bb * (L - c), M = Math.max(M1, M2);
  if (F === F2 || F / F2 > 4 || F2 / F > 4 || Math.abs(M1 - M2) / M < .06 || Math.abs(A - Math.round(A)) > 1e-6 || !ok(M)) return;
  return { txt: 'Deux charges différentes sont posées sur la même poutre.', don: [`F<sub>1</sub> = ${ef(F)}, à ${lg(a)} de A`, `F<sub>2</sub> = ${ef(F2)}, à ${lg(c)} de A`, `L = ${lg(L)}`, ...base], sec, mo: { L, sup: [[0, 'a'], [L, 'a']], P: [[a, F], [c, F2]] },
    fig: poutre({ L, sup: [[0, 'a'], [L, 'a']], P: [[a, 1], [c, 1]], tx: [[a, -30, 'F₁', 'start'], [c, -30, 'F₂', 'start'], [0, -12, 'A'], [L, -12, 'B']], dim: [[0, a, lg(a)], [a, c, lg(c - a)], [c, L, lg(L - c)]] }),
    et: [{ k: 'RA', q: 'Réaction à l\'appui A', s: 'R<sub>A</sub>', u: 'N', v: A, i: 'Moments par rapport à B : R<sub>A</sub> × L = F<sub>1</sub> × (sa distance à B) + F<sub>2</sub> × (sa distance à B).', d: `R<sub>A</sub> = {${nb(F)} × ${nb(L - a)} + ${nb(F2)} × ${nb(L - c)}|${nb(L)}}`, e: [[Bb, 'Tu as calculé l\'appui B. Pour A, prends les distances jusqu\'à B.'], [(F + F2) / 2, 'La moitié chacun, c\'est seulement si tout est symétrique.']] },
      { k: 'RB', q: 'Réaction à l\'appui B', s: 'R<sub>B</sub>', u: 'N', v: Bb, i: 'R<sub>A</sub> + R<sub>B</sub> = F<sub>1</sub> + F<sub>2</sub>.', d: `R<sub>B</sub> = ${nb(F + F2)} − ${nb(A)}`, e: [[A, 'C\'est encore l\'appui A.']] },
      { q: 'Moment sous F<sub>1</sub>', s: 'M<sub>1</sub>', u: 'N·mm', v: M1, i: 'Coupe sous F<sub>1</sub> et regarde à gauche : M<sub>1</sub> = R<sub>A</sub> × (distance de A à F<sub>1</sub>).', d: `M<sub>1</sub> = ${nb(A)} × ${nb(a)}`, e: [[M2, 'Ça, c\'est le moment sous F<sub>2</sub>.'], [F * a, 'À gauche de F<sub>1</sub>, la seule action est R<sub>A</sub>.']] },
      { q: 'Moment sous F<sub>2</sub>', s: 'M<sub>2</sub>', u: 'N·mm', v: M2, i: 'Coupe sous F<sub>2</sub> et regarde à droite, c\'est plus court : M<sub>2</sub> = R<sub>B</sub> × (distance de F<sub>2</sub> à B).', d: `M<sub>2</sub> = ${nb(Bb)} × ${nb(L - c)}`, e: [[A * c, 'En regardant à gauche, n\'oublie pas F<sub>1</sub> : R<sub>A</sub> × x − F<sub>1</sub> × (x − x<sub>1</sub>). À droite, c\'est plus simple.'], [M1, 'Ça, c\'est le moment sous F<sub>1</sub>.']] },
      { k: 'M', q: 'Moment à retenir pour le calcul', s: 'M', u: 'N·mm', v: M, i: 'On dimensionne avec le plus grand des deux.', d: `M = max(${nb(M1)} ; ${nb(M2)})`, e: [[Math.min(M1, M2), 'Prends le plus grand : c\'est lui qui casse la poutre.'], [M1 + M2, 'On n\'ajoute pas les moments de deux endroits différents. On prend le plus grand.']] }, ...suite(M)], fin: fin(M) };
}); };

const n7 = r => { const k0 = r.de(['F2', 'Q2', 'F1', 'Q1']), tube = r() < .3; return tirer(() => {
  const c = CAS4[k0], cons = k0[1] === '1', lim = cons ? 150 : 300, s0 = tube ? r.de(CREUX.filter(s => s.k === 'carre')) : { k: 'rect', b: 0, h: 0 }, [b, h] = tube ? [s0.b, s0.b] : r.de(RECT), L = r.de(cons ? [300, 400, 500, 600, 800, 1000] : [800, 1000, 1200, 1500, 2000, 2500, 3000]), x = c.l === 'F' ? r.de(FORCES) : r.de([.5, 1, 1.5, 2, 3, 4, 5, 6]), m = r.de([MAT.s235, MAT.s355, MAT.alu]);
  const z = tube ? eI(s0) : { I: b * h ** 3 / 12, i: 'Rectangle plein : I = {b·h³|12}.', d: `I = {${b} × ${h}³|12}`, e: [[b * h * h / 6, 'Ça, c\'est W, pour la contrainte. Pour la flèche, il faut I = b·h³/12.'], [h * b ** 3 / 12, 'Tu as échangé b et h. C\'est la hauteur qui est au cube.']] };
  const f = c.fl(x, L, m[2], z.I), fm = L / lim, sig = c.M(x, L) / (z.I / (h / 2)), o = c.o(L);
  if (f < .3 || f > 40 || Math.abs(f / fm - 1) < .08 || f / fm > 4 || f / fm < .15 || sig > m[1] * .8) return;
  const tient = f < fm, aut = { F2: 'F1', F1: 'F2', Q2: 'Q1', Q1: 'Q2' }[k0];
  return { txt: r.de(DECOR[k0]) + ' Cette fois, on vérifie qu\'elle ne plie pas trop.', don: [val(k0, x), `Longueur L = ${lg(L)}`, tube ? nomS(s0) : `Section ${b} × ${h} mm, posée sur chant`, `${maj(m[0])}, E = ${nb(m[2])} MPa`, `Flèche permise : L/${lim}`], fig: schema(k0, x, L), sec: section(tube ? s0 : { k: 'rect', b, h }), EI: m[2] * z.I, mo: c.l === 'F' ? { ...o, P: [[o.P[0][0], x]] } : { ...o, q: [[0, L, x, x]] },
    et: [{ q: 'Moment quadratique', s: 'I', u: 'mm⁴', v: z.I, i: z.i, d: z.d, e: z.e },
      { k: 'f', q: 'Flèche maximale', s: 'f', u: 'mm', v: f, i: `C'est une ${c.n} : f = ${c.ff}, tout en N et en mm.`, d: `f = ${c.fc(x, L, m[2], z.I)}`, e: [[CAS4[aut].fl(x, L, m[2], z.I), `Tu as pris la formule d'une ${CAS4[aut].n}.`], ...(k0 === 'Q2' ? [[f / 5, 'Il manque le 5 : f = 5·q·L⁴/(384·E·I).']] : [])] },
      { q: `Flèche permise, L/${lim}`, s: 'f<sub>max</sub>', u: 'mm', v: fm, i: `Divise la longueur, en mm, par ${lim}.`, d: `f<sub>max</sub> = {${nb(L)}|${lim}}`, e: [] },
      { q: 'La poutre est-elle assez raide ?', o: ['Oui, elle plie moins que permis', 'Non, elle plie trop'], r: tient ? 0 : 1, m: ['La flèche calculée dépasse la flèche permise.', 'La flèche calculée est plus petite que la flèche permise.'], i: 'Compare tes deux derniers résultats.', d: `${nb(f)} mm ${tient ? 'reste sous' : 'dépasse'} ${nb(fm)} mm.`, fixe: 1 },
      r.de([() => eclair('Tu doubles la portée L. La flèche est…', ['multipliée par 4', 'multipliée par 8', 'multipliée par 16', 'multipliée par 2'], c.l === 'F' ? 1 : 2, c.l === 'F' ? 'Avec une force, f contient L³ : 2³ = 8.' : 'Avec une charge répartie, f contient L⁴ : 2⁴ = 16.'),
        () => eclair('Tu doubles la hauteur h. La flèche est…', DIV, 2, 'I contient h³ : 2³ = 8.'),
        () => eclair('Tu passes de l\'acier à l\'aluminium, même section. La flèche est…', ['multipliée par 3', 'inchangée', 'divisée par 3', 'multipliée par 9'], 0, 'E est trois fois plus petit : 70 000 au lieu de 210 000 MPa.'),
        () => eclair('Tu remplaces l\'acier S235 par du S355. La flèche est…', ['inchangée', 'divisée par 1,5', 'multipliée par 1,5', 'divisée par 3'], 0, 'Tous les aciers ont presque le même E. Une nuance plus résistante ne raidit pas.')])()],
    fin: tient ? 'La poutre est assez raide.' : 'Trop souple. Augmente d\'abord la hauteur : la flèche dépend de h³.' };
}); };

const TAILLES = [10, 12, 15, 20, 25, 30, 35, 40, 45, 50, 60, 70, 80, 90, 100, 120];
const n8 = r => { const rond = r() < .4, k0 = r.de(['F2', 'F1', 'Q2']); return tirer(() => {
  const c = CAS4[k0], L = r.de(k0 === 'F1' ? [200, 300, 400, 500, 600, 800] : [600, 800, 1000, 1200, 1500, 2000, 2500]), x = c.l === 'F' ? r.de(FORCES) : r.de([1, 2, 3, 4, 5, 6, 8, 10]), m = r.de([MAT.s235, MAT.s355, MAT.alu]), k = r.de([2, 2, 2.5, 3]), b = r.de([10, 12, 15, 20, 25, 30, 40]), M = c.M(x, L), adm = m[1] / k, W = M / adm, d = rond ? Math.cbrt(32 * W / Math.PI) : Math.sqrt(6 * W / b), i = TAILLES.findIndex(v => v >= d);
  if (i < 1 || i > TAILLES.length - 3 || d < 14 || (!rond && (d < 1.4 * b || d > 5 * b))) return;
  if (TAILLES[i] / d < 1.025 || d / TAILLES[i - 1] < 1.025) return;
  const l = rond ? 'd' : 'h', u = rond ? 'Ø' : '', op = [TAILLES[i - 1], TAILLES[i], TAILLES[i + 1], TAILLES[i + 2]].map(v => `${u}${v} mm`);
  return { txt: r.de(DECOR[k0]) + ' À toi de choisir sa section.', don: [val(k0, x), `Longueur L = ${lg(L)}`, rond ? 'Rond plein, diamètre d à trouver' : `Plat de largeur b = ${b} mm, hauteur h à trouver`, mat(m), `Sécurité demandée : s = ${nb(k)}`], fig: schema(k0, x, L), sec: section(rond ? { k: 'rond', d: ' ?' } : { k: 'rect', b, h: Math.round(d) }).replace(`h = ${Math.round(d)}`, 'h = ?'), mo: null,
    et: [{ ...eM(k0, x, L), k: '' }, { q: 'Contrainte admissible', s: 'σ<sub>adm</sub>', u: 'MPa', v: adm, i: 'On garde de la marge : σ<sub>adm</sub> = {Re|s}.', d: `σ<sub>adm</sub> = {${m[1]}|${nb(k)}}`, e: [[m[1] * k, 'On divise : la contrainte doit rester sous Re.']] },
      { q: 'Module de flexion minimal', s: 'W<sub>min</sub>', u: 'mm³', v: W, i: 'On retourne σ = M/W : W = {M|σ<sub>adm</sub>}.', d: `W<sub>min</sub> = {${nb(M)}|${nb(adm)}}`, e: [[M / m[1], 'Utilise la contrainte admissible, pas Re : la marge doit être dedans.'], [adm / M, 'C\'est l\'inverse : M divisé par σ<sub>adm</sub>.']] },
      { q: rond ? 'Diamètre minimal' : 'Hauteur minimale', s: l + '<sub>min</sub>', u: 'mm', v: d, i: rond ? 'W = {π·d³|32}, donc d = ∛({32·W|π}). Sur ta calculatrice : puissance 1/3.' : 'W = {b·h²|6}, donc h = √({6·W|b}).', d: rond ? `d = ∛({32 × ${nb(W)}|π})` : `h = √({6 × ${nb(W)}|${b}})`, e: rond ? [[32 * W / Math.PI, 'Tu as trouvé d³. Il reste la racine cubique.'], [Math.sqrt(32 * W / Math.PI), 'Le diamètre est au cube : il faut une racine cubique, pas une racine carrée.']] : [[6 * W / b, 'Tu as trouvé h². Il reste la racine carrée.'], [W * 6 / b / 2, 'Il faut une racine carrée, pas une division par 2.']] },
      { q: 'Quelle taille du commerce choisis-tu ?', o: op, r: 1, m: ['Trop petit : la contrainte dépasserait la limite que tu t\'es fixée.', '', 'Ça tient, mais une taille plus petite suffit déjà.', 'Ça tient, mais tu alourdis la pièce pour rien.'], i: 'La plus petite taille au-dessus de ta valeur calculée.', d: `${nb(d)} mm calculés : on prend la taille juste au-dessus, ${op[1]}.`, fixe: 1 },
      ecSection(r)], fin: `Avec ${op[1]}, la sécurité réelle monte à ${nb(m[1] / (M / (rond ? Math.PI * TAILLES[i] ** 3 / 32 : b * TAILLES[i] ** 2 / 6)))}.` };
}); };

// arbres : flexion et torsion
const eArbre = (M, C, d, Re) => { const s = 32 * M / (Math.PI * d ** 3), ta = 16 * C / (Math.PI * d ** 3), eq = Math.hypot(s, Math.sqrt(3) * ta); return { eq, k: Re / eq, l: [
  { q: 'Contrainte de flexion', s: 'σ', u: 'MPa', v: s, i: 'Rond plein : W = {π·d³|32}, donc σ = {32·M|π·d³}.', d: `σ = {32 × ${nb(M)}|π × ${d}³}`, e: [[s / 2, '16, c\'est pour la torsion. En flexion : 32·M/(π·d³).'], [s * 2, 'Vérifie le coefficient : 32·M/(π·d³).']] },
  { q: 'Contrainte de torsion', s: 'τ', u: 'MPa', v: ta, i: 'En torsion : τ = {16·C|π·d³}, avec C en N·mm. 1 N·m = 1 000 N·mm.', d: `τ = {16 × ${nb(C)}|π × ${d}³}`, e: [[ta * 2, '32, c\'est pour la flexion. En torsion : 16·C/(π·d³).']] },
  { q: 'Contrainte équivalente de von Mises', s: 'σ<sub>eq</sub>', u: 'MPa', v: eq, i: 'σ<sub>eq</sub> = √(σ² + 3·τ²).', d: `σ<sub>eq</sub> = √(${nb(s)}² + 3 × ${nb(ta)}²)`, e: [[Math.hypot(s, ta), 'Il manque le 3 devant τ² : √(σ² + 3·τ²).'], [s + ta, 'On n\'ajoute pas σ et τ directement. On passe par √(σ² + 3·τ²).'], [Math.hypot(s, 2 * ta), 'Avec un 4, c\'est le critère de Tresca. On demande von Mises, avec un 3.'], [eq * eq, 'Il reste à prendre la racine carrée.'], [s + Math.sqrt(3) * ta, 'La racine porte sur toute la somme σ² + 3·τ².']] },
  { ...eS(Re, eq), i: 's = {Re|σ<sub>eq</sub>}.', d: `s = {${Re}|${nb(eq)}}` }] }; };
const eC = (Pk, N, C) => ({ q: 'Couple transmis', s: 'C', u: 'N·m', v: C / 1000, i: 'C = {P|ω}, avec ω = {2π·N|60}. Raccourci : C = 9 550 × {P en kW|N en tr/min}, en N·m.', d: `C = 9 550 × {${nb(Pk)}|${nb(N)}}`, e: [[Pk * 1000 / N, 'Il faut ω en rad/s : ω = 2π·N/60. Ou prends C = 9 550 × P/N.'], [9550 * N / Pk, 'C\'est l\'inverse : la puissance en haut, la vitesse en bas.'], [Pk * 1000 / (N / 60), 'N/60 donne des tours par seconde. Multiplie par 2π pour avoir des rad/s.']] });
const n9 = r => { const bon = marge(r), puis = r() < .55; return tirer(() => {
  const d = r.de([20, 25, 30, 35, 40, 50]), L = r.de([150, 200, 250, 300, 400, 500]), F = r.de(FORCES), m = r.de([MAT.s355, MAT.crmo]), Pk = r.de([1.5, 2.2, 3, 4, 5.5, 7.5, 11]), N = r.de([300, 500, 600, 750, 1000, 1500]), C = puis ? 9550 * Pk / N * 1000 : r.de([20, 30, 40, 50, 60, 80, 100, 120, 150, 200, 250]) * 1000, M = F * L / 4, z = eArbre(M, C, d, m[1]), s = 32 * M / (Math.PI * d ** 3), ta = 16 * C / (Math.PI * d ** 3);
  if (!bon(z.k) || s / ta > 6 || s / ta < .5 || ta < 5) return;
  return { txt: 'Un arbre porte une poulie entre deux paliers. Il plie sous l\'effort et il transmet un couple.', don: [`Effort sur la poulie F = ${ef(F)}, au milieu`, puis ? `Il transmet ${nb(Pk)} kW à ${nb(N)} tr/min` : `Couple C = ${nb(C / 1000)} N·m`, `Entre paliers : ${lg(L)}`, `Diamètre d = ${d} mm`, mat(m)], fig: arbre('F = ' + ef(F), 'C', L, d), sec: section({ k: 'rond', d }), mo: { ...CAS4.F2.o(L), P: [[L / 2, F]] },
    et: [...(puis ? [eC(Pk, N, C)] : []), { ...eM('F2', F, L), i: 'Les paliers sont deux appuis simples, la poulie est au milieu : M = {F·L|4}.' }, ...z.l,
      r.de([() => eclair('Tu doubles le diamètre d. La contrainte équivalente est…', DIV, 2, 'σ et τ contiennent toutes les deux d³ : 2³ = 8.'), () => eclair('Même puissance, mais l\'arbre tourne deux fois plus vite. Le couple est…', ['divisé par 2', 'multiplié par 2', 'inchangé', 'divisé par 4'], 0, 'P = C × ω : à puissance égale, plus vite veut dire moins de couple.'), () => eclair('L\'arbre tourne sous une charge fixe. La contrainte de flexion en un point de sa surface…', ['change de signe à chaque tour', 'reste constante', 'est nulle', 'augmente à chaque tour'], 0, 'Le point passe en haut puis en bas : traction, compression. C\'est la flexion rotative, cause classique de fatigue.')])()],
    fin: verdict(z.k, 'Il faut un diamètre plus grand, ou un acier plus résistant.') + ' Pour un arbre qui tourne, on vérifierait aussi la fatigue.' };
}); };

const n10 = r => { const bon = marge(r), v = r.de(['faux', 'potence', 'pignon']); return tirer(() => {
  if (v === 'pignon') {
    const d = r.de([25, 30, 35, 40, 50]), L = r.de([150, 200, 250, 300]), Dp = r.de([60, 80, 100, 120]), Pk = r.de([2.2, 3, 4, 5.5, 7.5, 11, 15]), N = r.de([200, 300, 400, 500, 600, 750]), m = r.de([MAT.s355, MAT.crmo]), C = 9550 * Pk / N * 1000, F = 2 * C / Dp, M = F * L / 4, z = eArbre(M, C, d, m[1]);
    if (!bon(z.k) || F > 15000 || Dp < 1.8 * d) return;
    return { txt: 'Un arbre reçoit sa puissance par un pignon placé au milieu, entre deux paliers. On néglige l\'effort radial de la denture.', don: [`Puissance ${nb(Pk)} kW à ${nb(N)} tr/min`, `Diamètre primitif du pignon D = ${Dp} mm`, `Entre paliers : ${lg(L)}`, `Diamètre de l'arbre d = ${d} mm`, mat(m)], fig: arbre('F<tspan dy="4" font-size="11">t</tspan>', 'C', L, d, `Ø${Dp}`), sec: section({ k: 'rond', d }), mo: { ...CAS4.F2.o(L), P: [[L / 2, F]] },
      et: [eC(Pk, N, C), { q: 'Effort tangentiel sur la denture', s: 'F<sub>t</sub>', u: 'N', v: F, i: 'Le couple agit au rayon D/2 : F<sub>t</sub> = {2·C|D}, avec C en N·mm.', d: `F<sub>t</sub> = {2 × ${nb(C)}|${Dp}}`, e: [[C / Dp, 'Le bras de levier est le rayon, D/2. Il manque un facteur 2.'], [C * Dp / 2, 'On divise le couple par le rayon.']] }, { ...eM('F2', F, L), i: 'Effort au milieu de deux paliers : M = {F<sub>t</sub>·L|4}.' }, ...z.l], fin: verdict(z.k, 'Il faut un diamètre plus grand, ou un acier plus résistant.') + ' La vraie denture ajoute un effort radial d\'environ 0,36·F<sub>t</sub>.' };
  }
  const [b, h] = r.de(RECT), m = r.de([MAT.s235, MAT.s355]), W = b * h * h / 6, sec = section({ k: 'rect', b, h }), base = [`Section ${b} × ${h} mm, posée sur chant`, mat(m)];
  if (v === 'potence') {
    const a = r.de([30, 45]), L = r.de([600, 800, 1000, 1200, 1500]), Pp = r.de([500, 800, 1000, 1200, 1500, 2000, 2500, 3000, 4000, 5000, 6000]), al = a * Math.PI / 180, T = Pp / (2 * Math.sin(al)), N = T * Math.cos(al), M = Pp * L / 4, sN = N / (b * h), sM = M / W, s = sN + sM, k = m[1] / s;
    if (!bon(k) || sN < .8) return;
    return { txt: 'Une potence : la poutre AB est articulée au mur en A et retenue en B par un tirant incliné. La charge est au milieu.', don: ['P = ' + ef(Pp), `AB = ${lg(L)}`, `Tirant à ${a}° de la poutre`, ...base], fig: potence('P = ' + ef(Pp), L, a), sec, mo: { ...CAS4.F2.o(L), P: [[L / 2, Pp]] },
      et: [{ q: 'Effort dans le tirant', s: 'T', u: 'N', v: T, i: `Moments par rapport à A : la partie verticale T·sin ${a}° agit à L, P agit à L/2. Donc T = {P|2·sin ${a}°}.`, d: `T = {${nb(Pp)}|2 × sin ${a}°}`, e: [[Pp / 2, 'Ça, c\'est seulement la partie verticale. Divise encore par sin ' + a + '°.'], [Pp / Math.sin(al), 'P est au milieu : son bras de levier est L/2. Il manque un facteur 2.'], [Pp / (2 * Math.cos(al)), 'La partie verticale du tirant est T·sin, pas T·cos.']] },
        { q: 'Compression de la poutre (valeur sans signe)', s: 'N', u: 'N', v: N, i: `Le tirant pousse la poutre contre le mur avec sa partie horizontale : N = T·cos ${a}°.`, d: `N = ${nb(T)} × cos ${a}°`, e: [[T, 'Prends seulement la partie horizontale du tirant : T × cos ' + a + '°.'], [T * Math.sin(al), 'Ça, c\'est la partie verticale. L\'horizontale est T × cos.']] },
        { ...eM('F2', Pp, L), i: 'Pour la flexion, A et B sont deux appuis simples : M = {P·L|4}.' }, { q: 'Contrainte due à la compression', s: 'σ<sub>N</sub>', u: 'MPa', v: sN, i: 'σ = {N|S}, avec S = b × h.', d: `σ<sub>N</sub> = {${nb(N)}|${b} × ${h}}`, e: [[N / W, 'Un effort dans l\'axe se divise par l\'aire S, pas par W.']] }, eW(b, h), { ...eSig(M, W, 'Contrainte due à la flexion', 'σ<sub>M</sub>') },
        { q: 'Contrainte la plus forte, en valeur absolue', s: 'σ', u: 'MPa', v: s, ab: .02 * s, i: 'Sur le dessus, la compression et la flexion compriment toutes les deux : on ajoute.', d: `σ = ${nb(sN)} + ${nb(sM)}`, e: [[sM - sN, 'Ça, c\'est la fibre du bas. En haut, les deux compressions s\'ajoutent.']] }, eS(m[1], s)], fin: verdict(k) + ' Pour une poutre plus longue, on vérifierait aussi le flambement.' };
  }
  const L = r.de([1000, 1200, 1500, 2000]), a = L * r.de([.2, .25, .3, .4]), q = r.de([1, 2, 3, 4, 5, 6]), F = r.de(FORCES), A = q * L / 2 - F * a / L, Bb = q * L + F - A, MB = F * a, MT = A * A / (2 * q), M = Math.max(MB, MT);
  if (A < .1 * q * L || Math.abs(MB - MT) / M < .08 || MB / MT > 5 || MT / MB > 5 || !bon(m[1] / (M / W))) return;
  const s = M / W, k = m[1] / s, n = 100 * (L + a) / L;
  return { txt: 'Une poutre dépasse de l\'appui B. Elle est chargée entre les appuis, et une force agit au bout qui dépasse.', don: [`q = ${nb(q)} kN/m entre A et B`, `F = ${ef(F)} au bout`, `L = ${lg(L)} et a = ${lg(a)}`, ...base], sec, mo: { L: L + a, n: Math.round(n), sup: [[0, 'a'], [L, 'a']], q: [[0, L, q, q]], P: [[L + a, F]] }, deuxM: 1,
    fig: poutre({ L: L + a, n: Math.round(n), sup: [[0, 'a'], [L, 'a']], q: [[0, L, .7, .7]], P: [[L + a, 1]], tx: [[L * .45, -34, `q = ${nb(q)} kN/m`], [L + a, -52, 'F = ' + ef(F), 'end'], [0, 22, 'A', 'end'], [L, 22, 'B', 'start']], dim: [[0, L, 'L = ' + lg(L)], [L, L + a, 'a']] }),
    et: [{ k: 'RA', q: 'Réaction à l\'appui A', s: 'R<sub>A</sub>', u: 'N', v: A, i: 'Moments par rapport à B : R<sub>A</sub>·L + F·a = q·L·{L|2}. La force au bout soulage A.', d: `R<sub>A</sub> = {${nb(q)} × ${nb(L)}|2} − {${nb(F)} × ${nb(a)}|${nb(L)}}`, e: [[q * L / 2, 'Tu as oublié la force F. Au bout, elle fait basculer la poutre et soulage A.'], [q * L / 2 + F * a / L, 'F fait basculer autour de B : son effet se retranche en A.'], [Bb, 'Ça, c\'est l\'appui B.']] },
      { k: 'RB', q: 'Réaction à l\'appui B', s: 'R<sub>B</sub>', u: 'N', v: Bb, i: 'Somme des forces : R<sub>A</sub> + R<sub>B</sub> = q·L + F.', d: `R<sub>B</sub> = ${nb(q * L)} + ${nb(F)} − ${nb(A)}`, e: [[q * L - A, 'N\'oublie pas F dans la somme des forces.'], [A, 'Ça, c\'est l\'appui A.']] },
      { q: 'Moment sur l\'appui B (valeur sans signe)', s: 'M<sub>B</sub>', u: 'N·mm', v: MB, i: 'Regarde à droite de B : il n\'y a que F, à la distance a.', d: `M<sub>B</sub> = ${nb(F)} × ${nb(a)}`, e: [[F * L, 'Le bras de levier est a, la partie qui dépasse.']] },
      { q: 'Moment maximal entre A et B', s: 'M<sub>AB</sub>', u: 'N·mm', v: MT, i: 'Il est maximal où T = 0, à x = {R<sub>A</sub>|q} de A. L\'aire du triangle de T donne M = {R<sub>A</sub>²|2·q}.', d: `M<sub>AB</sub> = {${nb(A)}²|2 × ${nb(q)}}`, e: [[q * L * L / 8, 'q·L²/8 serait vrai sans la force au bout. Ici R<sub>A</sub> a diminué : M = R<sub>A</sub>²/(2·q).'], [A * A / q, 'C\'est l\'aire d\'un triangle : il manque la division par 2.']] },
      { q: 'Quel moment gardes-tu pour dimensionner ?', o: ['Celui de l\'appui B', 'Celui entre A et B', 'La somme des deux', 'La moyenne des deux'], r: MB > MT ? 0 : 1, m: ['L\'autre moment est plus grand.', 'L\'autre moment est plus grand.', 'Ils sont à deux endroits différents : on ne les ajoute pas.', 'On garde toujours le pire des deux.'], i: 'Le plus grand des deux, sans regarder le signe.', d: `max(${nb(MB)} ; ${nb(MT)}) = ${nb(M)} N·mm`, fixe: 1 }, eW(b, h), eSig(M, W), eS(m[1], s)], fin: verdict(k) + (MB > MT ? ' Sur B, c\'est la fibre du haut qui est tendue.' : '') };
}); };

const HYP = {
  EAq: { n: 'encastrée d\'un côté, appuyée de l\'autre, charge répartie', o: L => ({ L, sup: [[0, 'e'], [L, 'a']] }), q: 1, f: '{q·L²|8}', M: (q, L) => q * L * L / 8, c: (q, L) => `{${nb(q)} × ${nb(L)}²|8}`, g: 'Moment maximal au mur : {q·L²|8}. Même valeur qu\'avec deux appuis, mais au mur.', ec: () => eclair('L\'encastrement se desserre et devient un simple appui. Le moment maximal…', ['garde la même valeur, mais passe au milieu', 'double', 'est divisé par 2', 'devient nul'], 0, 'Avec deux appuis simples, c\'est aussi q·L²/8, au milieu de la portée.') },
  EEF: { n: 'encastrée des deux côtés, force au milieu', o: L => ({ L, sup: [[0, 'e'], [L, 'e']] }), q: 0, f: '{F·L|8}', M: (F, L) => F * L / 8, c: (F, L) => `{${nb(F)} × ${nb(L)}|8}`, g: 'Deux encastrements, force au milieu : {F·L|8}, aux murs et au milieu.', ec: () => eclair('Les encastrements se desserrent et deviennent de simples appuis. Le moment maximal est…', ['multiplié par 2', 'inchangé', 'divisé par 2', 'multiplié par 4'], 0, 'On passe de F·L/8 à F·L/4.') },
  EEq: { n: 'encastrée des deux côtés, charge répartie', o: L => ({ L, sup: [[0, 'e'], [L, 'e']] }), q: 1, f: '{q·L²|12}', M: (q, L) => q * L * L / 12, c: (q, L) => `{${nb(q)} × ${nb(L)}²|12}`, g: 'Deux encastrements, charge répartie : {q·L²|12} aux murs, {q·L²|24} au milieu.', ec: () => eclair('Les encastrements se desserrent et deviennent de simples appuis. Le moment maximal est…', ['multiplié par 1,5', 'inchangé', 'multiplié par 2', 'divisé par 1,5'], 0, 'On passe de q·L²/12 à q·L²/8 : 12/8 = 1,5.') },
  AAA: { n: 'posée sur trois appuis, charge répartie', o: L => ({ L: 2 * L, sup: [[0, 'a'], [L, 'a'], [2 * L, 'a']] }), q: 1, f: '{q·L²|8}', M: (q, L) => q * L * L / 8, c: (q, L) => `{${nb(q)} × ${nb(L)}²|8}`, g: 'Trois appuis, deux travées L : {q·L²|8} sur l\'appui central.', ec: () => eclair('Tu enlèves l\'appui central. La portée double, et le moment maximal est…', ['multiplié par 4', 'multiplié par 2', 'inchangé', 'multiplié par 8'], 0, 'Deux appuis à 2L : q·(2L)²/8, soit 4 fois plus.') }
};
const n11 = r => { const bon = marge(r), k0 = r.de(Object.keys(HYP)); return tirer(() => {
  const c = HYP[k0], [b, h] = r.de(RECT), L = r.de([800, 1000, 1200, 1500, 2000, 2500]), x = c.q ? r.de([1, 2, 3, 4, 5, 6, 8, 10, 12]) : r.de(FORCES), m = r.de([MAT.s235, MAT.s355]), M = c.M(x, L), W = b * h * h / 6, s = M / W, k = m[1] / s, o = c.o(L), tot = o.L, qs = c.q ? { q: [[0, tot, x, x]] } : { P: [[L / 2, x]] };
  if (!bon(k)) return;
  const opt = { EAq: ['{q·L²|8}, au mur', '{q·L²|8}, au milieu', '{q·L²|2}, au mur', '{q·L²|12}, au mur'], EEF: ['{F·L|8}', '{F·L|4}', 'F·L', '{F·L|12}'], EEq: ['{q·L²|12}, aux murs', '{q·L²|8}, au milieu', '{q·L²|24}, aux murs', '{q·L²|2}, aux murs'], AAA: ['{q·L²|8}, sur l\'appui central', '{q·L²|8}, au milieu de chaque travée', '{q·L²|2}, sur l\'appui central', '{q·L²|12}, sur l\'appui central'] }[k0], me = { EAq: ['', 'Ça, c\'est avec deux appuis simples. L\'encastrement déplace le maximum au mur.', 'Ça, c\'est la console, sans appui au bout.', 'Ça, c\'est avec deux encastrements.'], EEF: ['', 'Ça, c\'est avec deux appuis simples.', 'Ça, c\'est la console.', '12, c\'est avec une charge répartie.'], EEq: ['', 'Ça, c\'est avec deux appuis simples.', '24, c\'est au milieu. Aux murs, c\'est le double.', 'Ça, c\'est la console.'], AAA: ['', 'Le maximum est sur l\'appui central : la poutre y est continue.', 'Ça, c\'est la console.', '12, c\'est avec deux encastrements.'] }[k0];
  return { txt: `Une poutre ${c.n}. Il y a un appui de trop : la statique seule ne suffit plus, on utilise le formulaire.`, don: [c.q ? `q = ${nb(x)} kN/m` : 'F = ' + ef(x), k0 === 'AAA' ? `Deux travées de L = ${lg(L)}` : `L = ${lg(L)}`, `Section ${b} × ${h} mm, posée sur chant`, mat(m)], sec: section({ k: 'rect', b, h }), mo: { ...o, ...qs },
    fig: poutre({ ...o, ...(c.q ? { q: [[0, tot, 1, 1]] } : { P: [[L / 2, 1]] }), tx: [c.q ? [tot / 2, -34, `q = ${nb(x)} kN/m`] : [L / 2, -30, 'F = ' + ef(x), 'start']], dim: k0 === 'AAA' ? [[0, L, lg(L)], [L, 2 * L, lg(L)]] : [[0, L, lg(L)]] }),
    et: [{ q: 'Quel est le moment maximal ?', o: opt.map(z => 'M = ' + z), r: 0, m: me, i: 'Encastrer des deux côtés divise le moment. Repère les appuis, puis le type de charge.', d: c.g }, { k: 'M', q: 'Moment maximal', s: 'M', u: 'N·mm', v: M, i: `M = ${c.f}.${c.q ? ' 1 kN/m = 1 N/mm.' : ''}`, d: `M = ${c.c(x, L)}`, e: k0 === 'AAA' ? [[x * L * L / 2, 'L est la longueur d\'une seule travée, pas la longueur totale.'], [x * L * L / 12, 'Diviser par 12, c\'est avec deux encastrements.']] : c.q ? [[x * L * L / 8, 'Diviser par 8, c\'est avec deux appuis simples, ou un seul encastrement.'], [x * L * L / 12, 'Diviser par 12, c\'est avec deux encastrements.'], [x * L * L / 24, '24, c\'est au milieu. Aux murs, on divise par 12.'], [x * L * L / 2, 'Ça, c\'est la console.']] : [[x * L / 4, 'Diviser par 4, c\'est avec deux appuis simples.'], [x * L, 'Ça, c\'est la console.']] },
      ...(k0 === 'AAA' ? [{ k: 'RC', q: 'Réaction de l\'appui central', s: 'R', u: 'N', v: 1.25 * x * L, i: 'L\'appui central prend le plus : R = {5·q·L|4}.', d: `R = {5 × ${nb(x)} × ${nb(L)}|4}`, e: [[x * L, 'Le partage n\'est pas égal : la continuité charge plus le milieu. R = 5·q·L/4.'], [2 * x * L / 3, 'Les trois appuis ne prennent pas la même part.'], [.375 * x * L, 'Ça, c\'est un appui d\'extrémité.']] }] : []),
      eW(b, h), eSig(M, W), eS(m[1], s), c.ec()], fin: verdict(k) };
}); };

// ---- liste : titre, sous-titre, temps visé en minutes, rappel, pages utiles
window.NIVEAUX = [
  { t: 'Force au milieu', s: 'Section pleine, deux appuis', mn: 3, f: n1, r: ['Force au milieu de deux appuis : M = {F·L|4}.', 'Rectangle : W = {b·h²|6}, avec h dans le sens de la charge.', 'σ = {M|W}, puis s = {Re|σ}.', 'Tout en N et en mm : tu obtiens des MPa.'], l: [['poutre-4', 'Les cas types']] },
  { t: 'Reconnaître le cas', s: 'Appuis ou console, force ou charge répartie', mn: 4, f: n2, r: ['Deux appuis : {F·L|4} ou {q·L²|8}.', 'Console : F·L ou {q·L²|2}.', '1 kN/m = 1 N/mm.'], l: [['poutre-4', 'Les cas types'], ['m-cas', 'Formulaire des 16 cas']] },
  { t: 'Force décalée', s: 'Trouver les réactions, puis le moment', mn: 5, f: n3, r: ['R<sub>A</sub> = {F·b|L} et R<sub>B</sub> = {F·a|L} : l\'appui le plus proche porte le plus.', 'Sous la force : M = R<sub>A</sub> × a.'], l: [['poutre-1', 'Réactions par le levier'], ['poutre-2', 'La coupure']] },
  { t: 'Ronds et tubes', s: 'I et W d\'une section qui n\'est pas un plat', mn: 6, f: n4, r: ['Rond plein : I = {π·d⁴|64}.', 'Section creuse : on enlève le I du vide.', 'W = {I|y}, avec y la demi-hauteur.'], l: [['poutre-6', 'La section : I et W']] },
  { t: 'Flexion et effort dans l\'axe', s: 'On tire ou on pousse pendant que ça plie', mn: 7, f: n5, r: ['Effort dans l\'axe : σ<sub>F</sub> = {F|S}, positive en traction, négative en compression.', 'Flexion : + {M|W} en bas, − {M|W} en haut.', 'On ajoute, puis on garde la plus grande en valeur absolue.'], l: [['lecon-4', 'Torsion et sollicitations composées'], ['poutre-5', 'La superposition']] },
  { t: 'Plusieurs charges', s: 'Superposer, ou couper au bon endroit', mn: 7, f: n6, r: ['Deux charges, même endroit critique : on ajoute les moments.', 'Deux forces symétriques à la distance a : M = F·a.', 'Deux forces différentes : réactions, puis le moment sous chaque force.'], l: [['poutre-5', 'La superposition'], ['poutre-3', 'Les aires de T']] },
  { t: 'La flèche', s: 'Vérifier que ça ne plie pas trop', mn: 6, f: n7, r: ['Deux appuis : {F·L³|48·E·I} ou {5·q·L⁴|384·E·I}.', 'Console : {F·L³|3·E·I} ou {q·L⁴|8·E·I}.', 'Acier : E = 210 000 MPa. Aluminium : 70 000 MPa.'], l: [['m-cas', 'Formulaire des 16 cas'], ['poutre-10', 'Les aires de moments']] },
  { t: 'Choisir la section', s: 'De la charge à la cote', mn: 6, f: n8, r: ['σ<sub>adm</sub> = {Re|s}, puis W<sub>min</sub> = {M|σ<sub>adm</sub>}.', 'Plat : h = √({6·W|b}). Rond : d = ∛({32·W|π}).', 'On arrondit toujours à la taille du dessus.'], l: [['poutre-7', 'Dimensionner à l\'envers']] },
  { t: 'Arbre qui plie et qui tourne', s: 'Flexion et torsion ensemble', mn: 7, f: n9, r: ['C = 9 550 × {P (kW)|N (tr/min)}, en N·m.', 'σ = {32·M|π·d³} et τ = {16·C|π·d³}.', 'Von Mises : σ<sub>eq</sub> = √(σ² + 3·τ²).'], l: [['lecon-4', 'Torsion et sollicitations composées']] },
  { t: 'Problèmes complets', s: 'Porte-à-faux, potence, arbre et pignon', mn: 10, f: n10, r: ['Isole la pièce et cherche d\'abord les efforts.', 'Trouve ensuite le moment le plus fort.', 'Finis par la contrainte et la sécurité.'], l: [['poutre-1', 'Réactions par le levier'], ['poutre-3', 'Les aires de T'], ['lecon-4', 'Sollicitations composées']] },
  { t: 'Un appui de trop', s: 'Bonus : poutres hyperstatiques', mn: 6, f: n11, r: ['Encastrée et appuyée, q : {q·L²|8} au mur.', 'Deux encastrements : {F·L|8}, ou {q·L²|12} aux murs.', 'Trois appuis, q : {q·L²|8} sur l\'appui central, qui porte {5·q·L|4}.'], l: [['poutre-14', 'La méthode des forces'], ['m-cas', 'Formulaire des 16 cas']] }
];
// exercice complet à partir d'un niveau et d'une graine ; les réponses à choix sont mélangées, sauf quand l'ordre a un sens
window.exercice = (n, g) => { const r = alea(g), x = NIVEAUX[n - 1].f(r); x.et.forEach(e => { if (e.o) e.ord = e.fixe ? e.o.map((_, i) => i) : r.mele(e.o.map((_, i) => i)); }); return x; };

// ---- calcul écrit à la main : 1000×2000/4, 25 000/3, √(60²+3×20²), π×40³/32
window.calcule = s => {
  s = String(s).toLowerCase().replace(/[\s\u00a0\u202f]/g, '').replace(/,/g, '.').replace(/[−–]/g, '-');
  if (s.includes('=')) s = s.split('=').filter(Boolean).pop() || '';
  s = s.replace(/(n[·.*]?mm|n[·.*]?m|kn|mpa|gpa|mm[²³⁴234]?|n|m)$/, '');
  const l = s.match(/\d+\.?\d*|\.\d+|sqrt|racine|pi|[π√∛()+\-*/x×·÷:^²³⁴]/g) || [];
  if (!s || l.join('') !== s) return NaN;
  let i = 0; const mult = '*x×·', div = '/÷:';
  const expr = () => { let v = terme(); while (l[i] === '+' || l[i] === '-') v = l[i++] === '+' ? v + terme() : v - terme(); return v; };
  const debut = c => c !== undefined && (/^[\d.(π√∛]/.test(c) || ['pi', 'sqrt', 'racine'].includes(c));
  const terme = () => { let v = signe(); for (;;) { const c = l[i]; if (c && c.length === 1 && mult.includes(c)) { i++; v *= signe(); } else if (c && c.length === 1 && div.includes(c)) { i++; v /= signe(); } else if (debut(c) && !(/^[\d.]/.test(c) && /^[\d.]/.test(l[i - 1]))) v *= signe(); else return v; } };
  const signe = () => l[i] === '-' ? (i++, -signe()) : l[i] === '+' ? (i++, signe()) : puis();
  const puis = () => { let v = atome(); for (;;) { const c = l[i]; if (c === '^') { i++; v **= signe(); } else if (c === '²') { i++; v **= 2; } else if (c === '³') { i++; v **= 3; } else if (c === '⁴') { i++; v **= 4; } else return v; } };
  const atome = () => { const c = l[i++]; if (c === '(') { const v = expr(); if (l[i++] !== ')') throw 0; return v; } if (c === 'π' || c === 'pi') return Math.PI; if (c === '√' || c === 'sqrt' || c === 'racine') return Math.sqrt(atome()); if (c === '∛') return Math.cbrt(atome()); if (c === undefined || !/^[\d.]/.test(c)) throw 0; return parseFloat(c); };
  try { const v = expr(); return i === l.length && isFinite(v) ? v : NaN; } catch (e) { return NaN; }
};
// juge une réponse chiffrée : { ok } ou { m : message }
window.juge = (e, x) => {
  const v = e.v, tol = Math.max(Math.abs(v) * .02, e.ab || 0), pres = (a, b, k = .012) => Math.abs(a - b) <= Math.abs(b) * k;
  if (Math.abs(x - v) <= tol) return { ok: 1 };
  if (Math.abs(x + v) <= tol) return e.sg ? { m: 'Bonne valeur, mais le signe est faux : traction positive, compression négative.' } : { ok: 1 };
  const vus = [...new Set((e.e || []).filter(([w]) => Math.abs(w - v) > 1.3 * tol && pres(x, w)).map(q => q[1]))];
  if (vus.length) return { m: vus.length > 1 ? `Deux pistes. ${vus[0]} Ou bien : ${vus[1]}` : vus[0] };
  const r = x / v, n = Math.log10(Math.abs(r)), k = Math.round(n);
  if (k && Math.abs(k) < 13 && Math.abs(n - k) < .009) return { m: `Les chiffres sont bons, mais tu es ${Math.abs(k) > 6 ? 'loin en puissance de dix' : nb(10 ** Math.abs(k)) + ' fois ' + (k > 0 ? 'trop grand' : 'trop petit')}. Mets tout en N et en mm${e.u ? `, réponse en ${e.u}` : ''}.` };
  for (const q of [2, 3, 4]) { if (pres(r, q, .01)) return { m: `Tu trouves exactement ${q} fois trop. Vérifie le nombre qui divise.` }; if (pres(r, 1 / q, .01)) return { m: `Tu trouves exactement ${q} fois trop peu. Vérifie le nombre qui divise.` }; }
  if (r > .88 && r < 1.12) return { m: 'Tout près. La méthode a l\'air bonne : refais la dernière opération.' };
  return { m: 'Ce n\'est pas ça. Vérifie la formule, ou ouvre l\'indice.' };
};
window.nombre = nb;
}
