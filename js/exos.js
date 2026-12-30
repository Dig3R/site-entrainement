// Exercices de poutres à étapes : on pose son calcul, chaque étape est corrigée avant de passer à la suivante.
const CLEX = 'prepa-maki-exo';
// E : exercice ouvert { n niveau, mix, g graine, i étape en cours, r étapes aidées, err essais ratés, sol réponses affichées, t1, tps }
let E = null, X = null;
try { E = JSON.parse(localStorage.getItem(CLEX) || 'null'); } catch (e) {}
const garderExo = () => { try { localStorage.setItem(CLEX, JSON.stringify(E)); } catch (e) {} };
const nouvelExo = (n, mix) => { E = { n, mix: !!mix, g: 1 + Math.random() * 1e9 | 0, i: 0, r: {}, err: 0, sol: 0, t1: Date.now(), tps: 0 }; X = exercice(n, E.g); garderExo(); };
const auHasard = () => { const l = NIVEAUX.map((_, i) => i + 1).filter(n => n <= 3 || (S.niv[n]?.ok || 0) > 0); return l[Math.random() * l.length | 0]; };
const ech = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', '\'': '&#39;' }[c]));
const duree = s => s < 60 ? s + ' s' : `${s / 60 | 0} min${s % 60 ? ' ' + pad(s % 60) : ''}`;
const trois = o => `<span class="trois" role="img" aria-label="${Math.min(o, 3)} réussites sur 3">${[0, 1, 2].map(i => `<i class="${i < o ? 'on' : ''}"></i>`).join('')}</span>`;

const niveau = (n, mix) => {
  const memes = E && !!E.mix === !!mix && (mix || E.n === n) && E.i >= 0;
  if (memes) { try { X = exercice(E.n, E.g); E.t1 = Date.now(); if (E.i >= X.et.length) nouvelExo(mix ? auHasard() : n, mix); } catch (e) { nouvelExo(mix ? auHasard() : n, mix); } } else nouvelExo(mix ? auHasard() : n, mix);
  const v = NIVEAUX[E.n - 1], p = PAS['n' + E.n], o = S.niv[E.n]?.ok || 0;
  page(fil(['accueil', 'Mon arbre'], ['b-niveaux', 'Poutres par niveaux']), mix ? 'Mélange' : `Niveau ${n} : ${v.t[0].toLowerCase() + v.t.slice(1)}`, mix ? 'Le niveau n\'est pas annoncé : à toi de reconnaître le problème.' : `${v.s}. Vise ${v.mn} minutes.`, `<div class="exo-l"><section class="enonce" id="enonce"></section><section class="calcul"><ol class="etapes" id="etapes"></ol><p class="sr" id="annonce" aria-live="polite"></p></section></div>`,
    mix ? '' : `<p class="etat-n" id="etat-n">${trois(o)} ${o >= 3 ? 'Niveau validé' : o ? `${pl(o, 'réussite')} sur 3` : 'Trois réussites valident le niveau'}</p>`);
  enonce(); etapes(true);
};
const enonce = () => { const v = NIVEAUX[E.n - 1]; $('enonce').innerHTML = `<p class="ctx">${X.txt}</p><div class="figs">${X.fig}</div><div class="donnees"><div class="figs">${X.sec}</div><ul class="don">${X.don.map(d => `<li>${d}</li>`).join('')}</ul></div>${E.mix ? '' : `<details class="rappel"><summary>Rappel de la méthode</summary><div><ul>${v.r.map(x => `<li>${fr(x)}</li>`).join('')}</ul><div class="row">${v.l.map(([h, t]) => `<a class="btn g" href="#${h}">${t}</a>`).join('')}</div></div></details>`}<button class="lien" data-exo="autre">Changer les valeurs</button>`; };

const OPS = [['×', '×'], ['÷', '÷'], ['+', '+'], ['−', '−'], ['(', '('], [')', ')'], ['x²', '²'], ['x³', '³'], ['√', '√('], ['π', 'π']];
const valeur = e => `${nombre(e.v)}${e.u ? ' ' + e.u : ''}`;
const etapes = premier => {
  const l = X.et, i = E.i, z = $('etapes');
  z.innerHTML = l.map((e, j) => {
    if (j < i) return `<li class="fait${E.r[j] ? ' aide' : ''}"><span class="qe">${e.q}</span>${e.o ? `<b>${fr(e.o[e.r])}</b><span class="de">${fr(e.d)}</span>` : `<span class="de">${fr(e.d)} = <b>${valeur(e)}</b></span>`}</li>`;
    if (j > i) return E.n <= 4 && !E.mix ? `<li class="plus-tard"><span class="qe">${e.eclair ? 'Question éclair' : e.q}</span></li>` : '';
    return `<li class="la">${e.eclair ? '<span class="mut">Question éclair, sans calcul</span>' : ''}${e.o ? `<p class="qe">${e.q}</p><div class="choix-e">${e.ord.map(k => `<button class="o" data-ch="${k}">${fr(e.o[k])}</button>`).join('')}</div>`
      : `<form id="fx" novalidate><label class="qe" for="rep">${e.q}</label><div class="saisie"><span class="sy">${e.s} =</span><input id="rep" inputmode="decimal" enterkeyhint="done" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-describedby="ret"><span class="un">${e.u}</span></div><p class="vaut" id="vaut"></p><div class="ops" role="group" aria-label="Ajouter une opération">${OPS.map(([t, v]) => `<button type="button" data-op="${v}">${t}</button>`).join('')}</div><button class="btn go">Vérifier</button></form>`}
<div id="ret" class="ret-e"></div><div class="aides"><button class="lien" data-exo="indice">Indice</button><button class="lien" data-exo="reponse">Voir la réponse</button></div></li>`;
  }).join('') + (i < l.length && (E.n > 4 || E.mix) && l.length - i > 1 ? `<li class="plus-tard"><span class="qe">Encore ${pl(l.length - i - 1, 'étape')}</span></li>` : '') + (i >= l.length ? `<li class="fin">${finExo()}</li>` : '');
  const r = $('rep');
  if (r && E.txt) { r.value = E.txt; apercu(); }
  if (r && (!premier || matchMedia('(pointer:fine)').matches)) r.focus({ preventScroll: premier });
  if (!premier) z.querySelector('.la,.fin')?.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
};
const dire = (h, c) => { const r = $('ret'); r.className = 'ret-e ' + c; r.innerHTML = `<p>${fr(h)}</p>`; $('annonce').textContent = r.textContent; };
const avancer = (aide, mot) => {
  E.tps += Math.min(600, (Date.now() - E.t1) / 1e3); E.t1 = Date.now();
  if (aide) { E.r[E.i] = 1; E.sol++; }
  E.i++; E.txt = ''; let bon = null;
  if (E.i >= X.et.length) {
    const cle = [E.n, ...(E.mix ? ['mix'] : [])], t = Math.round(E.tps); E.ok = !E.sol; bon = E.ok;
    E.avant = S.niv[E.n]?.ok || 0;
    cle.forEach(k => { const s = S.niv[k] ??= { ok: 0, nb: 0 }; s.nb++; if (E.ok) { s.ok++; if (!s.tps || t < s.tps) s.tps = t; } });
    noter('exo', { id: E.n, ok: E.ok ? 1 : 0, s: t }); if (E.ok && E.avant === 2) noter('niveau', { id: E.n });
  }
  garderExo(); etapes(false); $('annonce').textContent = mot || '';
  const en = $('etat-n'), o = S.niv[E.n]?.ok || 0; if (en && bon) en.innerHTML = `${trois(o)} ${o >= 3 ? 'Niveau validé' : `${pl(o, 'réussite')} sur 3`}`;
};
const finExo = () => {
  const o = S.niv[E.n]?.ok || 0, valide = E.ok && E.avant === 2, n = E.n + 1, t = Math.round(E.tps), b = S.niv[E.n]?.tps;
  return `${valide ? `<div class="tampon" aria-hidden="true"><span>Bon pour exécution</span><small>Niveau ${E.n}, ${new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}</small></div>` : ''}<h2>${valide ? `Niveau ${E.n} validé` : E.ok ? 'Réussi' : 'Terminé, avec de l\'aide'}</h2>
<p>${duree(t)}${E.ok && b === t && (S.niv[E.n].nb > 1) ? ', ton meilleur temps' : ''}. ${E.sol ? `${pl(E.sol, 'réponse')} affichée${E.sol > 1 ? 's' : ''} : cet essai ne compte pas dans les trois réussites.` : E.err ? `${pl(E.err, 'essai')} raté${E.err > 1 ? 's' : ''}, mais tu as tout trouvé seul.` : 'Sans aucune erreur.'}</p>
<p class="conclu"><b>Conclusion.</b> ${X.fin}</p>${E.mix ? `<p class="mut">C'était le niveau ${E.n} : ${NIVEAUX[E.n - 1].t.toLowerCase()}.</p>` : ''}
<div class="row"><button class="btn ${o >= 3 && !E.mix ? 'g' : 'go'}" data-exo="autre">Autre exercice</button>${!E.mix && NIVEAUX[n - 1] ? `<a class="btn ${o >= 3 ? 'go' : 'g'}" href="#niveau-${n}">Niveau ${n} : ${NIVEAUX[n - 1].t.toLowerCase()}</a>` : ''}<a class="btn g" href="#accueil">Voir mon arbre</a></div>`;
};
const verifier = () => {
  const e = X.et[E.i], r = $('rep'), x = calcule(r.value);
  if (!r.value.trim()) return dire('Écris ton résultat, ou ton calcul complet : 1000×2000÷4.', 'info');
  if (isNaN(x)) return dire('Je ne lis pas ce calcul. Écris-le comme 1000×2000÷4, ou donne juste le résultat.', 'info');
  const j = juge(e, x);
  if (j.ok) return avancer(false, `Juste. ${e.q} : ${valeur(e)}`);
  E.err++; garderExo(); dire(j.m, 'non'); r.classList.remove('secoue'); void r.offsetWidth; r.classList.add('secoue');
};
const choisir = (k, b) => { const e = X.et[E.i]; if (k === e.r) return avancer(false, 'Juste.'); E.err++; garderExo(); b.disabled = true; b.classList.add('ko'); dire((e.m[k] || 'Non.') + (e.eclair ? ' Regarde la formule, puis choisis encore.' : ''), 'non'); };
const clicExo = t => {
  const a = t.dataset.exo;
  if (a === 'autre') { nouvelExo(E.mix ? auHasard() : E.n, E.mix); enonce(); etapes(false); scrollTo({ top: 0 }); return true; }
  if (a === 'indice') { dire(X.et[E.i].i, 'info'); return true; }
  if (a === 'reponse') { avancer(true, 'Réponse affichée.'); return true; }
  if (t.dataset.ch !== undefined) { choisir(+t.dataset.ch, t); return true; }
  if (t.dataset.op) { const r = $('rep'), [d, f] = [r.selectionStart ?? r.value.length, r.selectionEnd ?? r.value.length]; r.setRangeText(t.dataset.op, d, f, 'end'); r.focus(); apercu(); return true; }
  return false;
};
// montre la valeur d'un calcul pendant qu'on le tape
const apercu = () => { const r = $('rep'), v = E.txt = r.value, x = calcule(v), op = /[^\d\s.,\u00a0\u202f−-]/.test(v.replace(/^[−-]/, '')) || /\d[−-]/.test(v); $('vaut').textContent = op && !isNaN(x) ? '= ' + nombre(x, Math.abs(x) >= 1000 ? 0 : 3) : ''; garderExo(); };
