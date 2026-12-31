// Petites pièces 3D en SVG : des facettes éclairées, dessinées de l'arrière vers l'avant.
// Une scène : f facettes { p points, c 1 si orange }, t trous ronds { x, y, z, r, h }, g facettes placées devant les trous,
// l lignes { p, c 'esq' 'axe' 'che' 'plan' }, k cotes { a, b, d décalage, t texte }.
{
const V3 = { moins: (a, b) => a.map((v, i) => v - b[i]), x: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], s: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], u: a => { const n = Math.hypot(...a) || 1; return a.map(v => v / n); } };
const proj = ([x, y, z]) => [(x - y) * .866, (x + y) * .5 - z];
const LUM = V3.u([.52, .22, .86]);
const normale = p => { let n = [0, 0, 0]; p.forEach((a, i) => { const b = p[(i + 1) % p.length]; n = [n[0] + (a[1] - b[1]) * (a[2] + b[2]), n[1] + (a[2] - b[2]) * (a[0] + b[0]), n[2] + (a[0] - b[0]) * (a[1] + b[1])]; }); return V3.u(n); };
const prof = p => p.reduce((a, q) => a + q[0] + q[1] + q[2], 0) / p.length;
const teinte = (n, c) => { const i = Math.max(0, Math.min(1, .12 + .88 * Math.max(0, V3.s(n, LUM)))), [a, b] = c ? [[214, 124, 32], [255, 222, 178]] : [[120, 145, 200], [240, 245, 255]]; return `rgb(${a.map((v, k) => Math.round(v + (b[k] - v) * i)).join(',')})`; };

// ---- formes. Toutes les facettes tournent dans le sens qui met la normale vers l'extérieur.
const cercle = (r, n = 40, x = 0, y = 0) => Array.from({ length: n }, (_, i) => [x + r * Math.cos(2 * Math.PI * i / n), y + r * Math.sin(2 * Math.PI * i / n)]);
const rect = (a, b, x = 0, y = 0) => [[x, y], [x + a, y], [x + a, y + b], [x, y + b]];
const arrondi = (a, b, r, n = 7) => [[a - r, b - r, 0], [r, b - r, 1], [r, r, 2], [a - r, r, 3]].flatMap(([x, y, q]) => Array.from({ length: n + 1 }, (_, i) => { const t = (q + i / n) * Math.PI / 2; return [x + r * Math.cos(t), y + r * Math.sin(t)]; }));
const casse = (a, b, c) => [[c, 0], [a - c, 0], [a, c], [a, b - c], [a - c, b], [c, b], [0, b - c], [0, c]];
const XY = z => ([u, v]) => [u, v, z];              // profil posé à plat
const XZ = y => ([u, v]) => [u, y, v];              // profil debout, face à gauche
// relie des sections de même nombre de points, puis ferme les bouts
const relier = (s, c, bouts = true) => { const f = [], n = s[0].length; for (let i = 0; i < s.length - 1; i++) for (let j = 0; j < n; j++) { const k = (j + 1) % n; f.push({ p: [s[i][j], s[i][k], s[i + 1][k], s[i + 1][j]], c: typeof c === 'function' ? c(i, j) : c }); } if (bouts) { const b = typeof c === 'function' ? 0 : c; f.push({ p: [...s[0]].reverse(), c: b }, { p: s[s.length - 1], c: b }); } return f; };
const pousser = (poly, h, c, z = 0, m = 5) => relier(Array.from({ length: m + 1 }, (_, i) => poly.map(XY(z + h * i / m))), c);
// profil dans le plan x-z, poussé vers la gauche (y croissant)
const pousserY = (poly, y0, y1, c, m = 6, bouts = true) => relier(Array.from({ length: m + 1 }, (_, i) => [...poly].reverse().map(XZ(y0 + (y1 - y0) * i / m))), c, bouts);
const tourner = (pr, c, n = 56, [ox, oy, oz] = [0, 0, 0]) => { const f = [], m = pr.length; for (let i = 0; i < m; i++) { const a = pr[i], b = pr[(i + 1) % m]; if (a[0] < 1e-6 && b[0] < 1e-6) continue; for (let j = 0; j < n; j++) { const t = 2 * Math.PI * j / n, u = 2 * Math.PI * (j + 1) / n, P = ([r, z], w) => [ox + r * Math.cos(w), oy + r * Math.sin(w), oz + z]; let p = [P(a, t), P(a, u), P(b, u), P(b, t)]; if (a[0] < 1e-6) p = [p[0], p[2], p[3]]; else if (b[0] < 1e-6) p = [p[0], p[1], p[2]]; f.push({ p, c: typeof c === 'function' ? c(i) : c }); } } return f; };
// relief : une grille de cases avec une hauteur chacune (poches, coques, bossages rectangulaires)
const relief = (xs, ys, h, c = () => 0) => {
  const fin = l => l.flatMap((v, i) => i === l.length - 1 ? [v] : Array.from({ length: Math.max(1, Math.round((l[i + 1] - v) / 9)) }, (_, k, a) => v + (l[i + 1] - v) * k / Math.max(1, Math.round((l[i + 1] - v) / 9))));
  const X = fin(xs), Y = fin(ys), f = [], H = (i, j) => i < 0 || j < 0 || i >= X.length - 1 || j >= Y.length - 1 ? 0 : h((X[i] + X[i + 1]) / 2, (Y[j] + Y[j + 1]) / 2);
  const mur = (a, b, z0, z1, col) => { const m = Math.max(1, Math.round((z1 - z0) / 9)); for (let k = 0; k < m; k++) { const p = z0 + (z1 - z0) * k / m, q = z0 + (z1 - z0) * (k + 1) / m; f.push({ p: [[...a, p], [...b, p], [...b, q], [...a, q]], c: col }); } };
  for (let i = 0; i < X.length - 1; i++) for (let j = 0; j < Y.length - 1; j++) {
    const z = H(i, j), x0 = X[i], x1 = X[i + 1], y0 = Y[j], y1 = Y[j + 1], mx = (x0 + x1) / 2, my = (y0 + y1) / 2; if (!z) continue;
    f.push({ p: [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], c: c(mx, my, z, 'h') });
    const d = H(i + 1, j), g = H(i, j + 1); if (d < z) mur([x1, y0], [x1, y1], d, z, c(x1 + .01, my, d, 'm')); if (g < z) mur([x1, y1], [x0, y1], g, z, c(mx, y1 + .01, g, 'm'));
  }
  return f;
};
// profil circulaire le long d'un chemin
const suivre = (ch, r, c, helice) => { const n = ch.length, s = ch.map((p, i) => { const T = V3.u(V3.moins(ch[Math.min(n - 1, i + 1)], ch[Math.max(0, i - 1)])); let N = helice ? V3.u([p[0], p[1], 0]) : V3.u(V3.x([0, 1, 0], T)); if (helice) N = V3.u(V3.moins(N, T.map(v => v * V3.s(N, T)))); const B = V3.x(T, N); return cercle(r, 16).map(([u, v]) => p.map((q, k) => q + u * N[k] + v * B[k])); }); return relier(s, c); };
// chemin en ligne brisée avec des coudes arrondis, dans le plan x-z
const coude = (pts, R) => { const o = [pts[0]]; for (let i = 1; i < pts.length - 1; i++) { const a = V3.u(V3.moins(pts[i - 1], pts[i])), b = V3.u(V3.moins(pts[i + 1], pts[i])), p = a.map((v, k) => pts[i][k] + v * R), q = b.map((v, k) => pts[i][k] + v * R); for (let t = 0; t <= 1.001; t += .125) o.push(p.map((v, k) => (1 - t) ** 2 * v + 2 * t * (1 - t) * pts[i][k] + t * t * q[k])); } o.push(pts[pts.length - 1]); return o.flatMap((p, i) => { if (!i) return [p]; const a = o[i - 1], d = Math.hypot(...V3.moins(p, a)), m = Math.max(1, Math.round(d / 8)); return Array.from({ length: m }, (_, k) => a.map((v, z) => v + (p[z] - v) * (k + 1) / m)); }); };

// ---- rendu d'une scène à l'échelle k, centrée dans un cadre
const plus = (a, b, k = 1) => a.map((v, i) => v + b[i] * k);
const bornes = S => { const l = [...(S.f || []), ...(S.g || [])].flatMap(f => f.p).concat([ ...(S.l || []).flatMap(q => q.p), ...(S.k || []).flatMap(({ a, b, d }) => [plus(a, d), plus(b, d)])]).map(proj), x = l.map(p => p[0]), y = l.map(p => p[1]); return [Math.min(...x), Math.max(...x), Math.min(...y), Math.max(...y)]; };
let nc = 0;
const dessiner = (S, cx, cy, k) => {
  const [a, b, c, d] = bornes(S), q = p => { const [x, y] = proj(p); return [cx + (x - (a + b) / 2) * k, cy + (y - (c + d) / 2) * k]; }, ch = l => l.map(p => q(p).map(v => v.toFixed(1)).join(' ')).join('L');
  const groupe = L => {
  const F = L.map(f => { const n = normale(f.p); return { ...f, n, v: V3.s(n, [1, 1, 1]) > 1e-4, d: prof(f.p) }; }).sort((x, y) => x.d - y.d);
  // arêtes vives, contours apparents et bords libres
  const cle = p => p.map(v => Math.round(v * 50)).join(','), A = new Map();
  F.forEach((f, i) => f.p.forEach((p, j) => { const z = f.p[(j + 1) % f.p.length], m = [cle(p), cle(z)].sort().join('|'); if (cle(p) === cle(z)) return; (A.get(m) || A.set(m, { p: [p, z], f: [] }).get(m)).f.push(i); }));
  const apres = F.map(() => []);
  for (const e of A.values()) { const v = e.f.filter(i => F[i].v); if (!v.length) continue; const [i, j] = e.f; if (e.f.length === 1 || e.f.some(x => !F[x].v) || V3.s(F[i].n, F[j].n) < .8) apres[Math.max(...v)].push(e.p); }
  return F.map((f, i) => { if (!f.v) return ''; const t = teinte(f.n, f.c); return `<path d="M${ch(f.p)}z" style="fill:${t};stroke:${t};stroke-width:.7;stroke-linejoin:round"/>` + apres[i].map(e => `<path d="M${ch(e)}" style="stroke:#10182b;stroke-width:1.5;stroke-linecap:round"/>`).join(''); }).join('');
  };
  let o = '';
  const plan = (S.l || []).filter(l => l.c === 'plan'), devant = (S.l || []).filter(l => l.c !== 'plan');
  o += plan.map(l => `<path d="M${ch(l.p)}z" style="fill:#eef2fb;stroke:#9fb2dc;stroke-width:1"/>`).join('');
  o += groupe(S.f || []);
  // trous ronds sur une face horizontale : paroi du fond, puis ce qu'on voit au travers
  (S.t || []).forEach(({ x, y, z, r, h, fond, c: or }) => { const id = 'tr' + nc++, haut = ch(cercle(r, 36, x, y).map(XY(z))), bas = ch(cercle(r, 36, x, y).map(XY(z - h))); o += `<clipPath id="${id}"><path d="M${haut}z"/></clipPath><path d="M${haut}z" style="fill:${or ? '#e2983f' : '#8ea6d6'};stroke:none"/><path clip-path="url(#${id})" d="M${bas}z" style="fill:${fond || '#fff'};stroke:#10182b;stroke-width:1.1"/><path d="M${haut}z" style="stroke:#10182b;stroke-width:1.5"/>`; });
  if (S.g) o += groupe(S.g);
  o += devant.map(l => `<path d="M${ch(l.p)}${l.z ? 'z' : ''}" style="stroke:${l.c === 'esq' ? '#d9660b' : l.c === 'che' ? '#0d3b8e' : '#0d3b8e'};stroke-width:${l.c === 'axe' ? 1.4 : 2.6};${l.c === 'axe' ? 'stroke-dasharray:14 3 3 3' : l.c === 'che' ? 'stroke-dasharray:7 4' : ''};stroke-linejoin:round;stroke-linecap:round"/>`).join('');
  // cotes : lignes d'attache, ligne de cote fléchée, texte à l'extérieur
  o += (S.k || []).map(({ a, b, d, t }) => { const A = q(a), Z = q(b), P = q(plus(a, d)), R = q(plus(b, d)), n = Math.hypot(P[0] - A[0], P[1] - A[1]) || 1, u = [(P[0] - A[0]) / n, (P[1] - A[1]) / n], g = Math.atan2(R[1] - P[1], R[0] - P[0]) * 180 / Math.PI, c = v => v.toFixed(1), f = ([x, y], r) => `<path class="a" transform="translate(${c(x)} ${c(y)}) rotate(${c(r)})" d="M0 0L-10 3.6V-3.6z"/>`, tx = (P[0] + R[0]) / 2 + u[0] * 11, ty = (P[1] + R[1]) / 2 + u[1] * 15 + 6; return `<path class="t" d="M${c(A[0] + u[0] * 2)} ${c(A[1] + u[1] * 2)}L${c(P[0] + u[0] * 4)} ${c(P[1] + u[1] * 4)}M${c(Z[0] + u[0] * 2)} ${c(Z[1] + u[1] * 2)}L${c(R[0] + u[0] * 4)} ${c(R[1] + u[1] * 4)}M${c(P[0])} ${c(P[1])}L${c(R[0])} ${c(R[1])}"/>${f(P, g + 180)}${f(R, g)}<text class="cd" x="${c(tx)}" y="${c(ty)}" text-anchor="${u[0] > .4 ? 'start' : u[0] < -.4 ? 'end' : 'middle'}">${t}</text>`; }).join('');
  return o;
};
const cadre = (w, h, b, aria) => `<svg class="dwg bm s3" viewBox="0 0 ${w} ${h}" role="img" aria-label="${aria}">${b}</svg>`;
// départ et résultat côte à côte, à la même échelle
const paire = (A, Z, mots = ['Départ', 'Résultat']) => { const e = S => { const [a, b, c, d] = bornes(S); return Math.min(178 / (b - a), 146 / (d - c)); }, k = Math.min(e(A), e(Z), 2.4); return cadre(440, 200, dessiner(A, 104, 84, k) + dessiner(Z, 336, 84, k) + '<path d="M203 84h24" style="stroke:#10182b;stroke-width:2"/><path class="a" d="M234 84l-10-5v10z"/>' + `<text x="104" y="192" text-anchor="middle" class="b">${mots[0]}</text><text x="336" y="192" text-anchor="middle" class="b">${mots[1]}</text>`, 'Pièce avant et après la fonction'); };
// quatre étapes numérotées, deux par deux
const etapes = (l, aria) => { const e = S => { const [a, b, c, d] = bornes(S); return Math.min(190 / (b - a), 128 / (d - c)); }, k = Math.min(...l.map(x => e(x[1]))); return cadre(440, 350, l.map(([t, S], i) => { const x = 112 + (i % 2) * 216, y = 76 + (i / 2 | 0) * 176; return dessiner(S, x, y, k) + `<text x="${x}" y="${y + 90}" text-anchor="middle" class="b">${i + 1}. ${t}</text>`; }).join(''), aria); };
const seule = (S, w = 220, h = 170, mg = 10) => { const [a, b, c, d] = bornes(S), k = Math.min((w - 2 * mg) / (b - a), (h - 2 * Math.min(mg, 24)) / (d - c), 3); return cadre(w, h, dessiner(S, w / 2, h / 2, k), 'Pièce en perspective'); };
window.SOL3 = { etapes, cercle, rect, arrondi, casse, XY, XZ, relier, pousser, pousserY, tourner, relief, suivre, coude, dessiner, paire, seule, bornes, cadre };
}
