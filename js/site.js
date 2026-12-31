// Accueil en arbre, pages de branche, exercices, examens, bilan, et la navigation entre les pages.

// ---- accueil
let jourVu = null;
const accueil = () => {
  const g = deCote(), i = palier(g.p), n = PALIERS[i + 1], s = suite(), auj = duJour();
  rendre(`<div class="bande acc"><div class="w acc-l">
<div class="etat"><h1>Ton arbre</h1><p class="gros">${pc(g.p)}</p><p class="expl">${g.ok ? `${pl(g.ok, 'étape acquise').replace('étape acquises', 'étapes acquises')} sur ${g.n}. Une feuille verdit quand l'étape est acquise.` : `${g.n} étapes t'attendent. Une feuille verdit quand l'étape est acquise. Commence par l'orange.`}</p>
<a class="suite" ${vers(s.c)}><small>${s.sup ? 'Pour aller plus loin' : 'À faire maintenant'}</small><b>${s.t}</b></a><a class="tps" id="tps" href="#bilan" aria-label="Temps de travail">${bandeTemps()}</a><button class="lien saut" data-saut="plan">${auj ? `Aujourd'hui : ${auj.l.filter(faite).length} sur ${auj.l.length}, voir la liste` : 'Voir le planning'}</button>
<div class="palier">${plaquettes(i)}<p><b>${PALIERS[i].n}, Ra ${PALIERS[i].ra}</b><br>${n ? `${n.n} à ${pc(n.p)} de l'arbre` : 'Dernier palier atteint'}</p></div></div>
<div class="foret"><div id="ar-meca"></div><div id="ar-en"></div></div><section id="plan"></section></div></div>
<div class="w corps"><section id="fait"></section></div>`, 'v-acc');
  dessinerArbre(); planning(); fait();
};
const dessinerArbre = force => {
  const s = suite().c.p;
  for (const c of ['meca', 'en']) { const z = $('ar-' + c); if (!z) return; const w = Math.floor(z.clientWidth / 2); if (!force && z.dataset.w === String(w)) continue; z.dataset.w = w; z.innerHTML = espalier(c, w, s, innerWidth > 1020); }
  const neuves = Object.values(PAS).filter(p => acquis(p) && !S.vu[p.id]);
  if (neuves.length) setTimeout(() => { neuves.forEach(p => S.vu[p.id] = 1); save(); }, 1600);
};
const dJ = () => { const n = Math.round((new Date(TEST + 'T12:00') - new Date(jourDe() + 'T12:00')) / 864e5); return n > 1 ? `Tests dans ${n} jours` : n === 1 ? 'Tests demain' : n === 0 ? 'C\'est aujourd\'hui' : ''; };
const planning = () => {
  const auj = duJour(), d = JOURS[jourVu ?? (auj ? JOURS.indexOf(auj) : JOURS.length - 1)], hier = JOURS.filter(x => x.d < jourDe()).flatMap(x => x.l).filter(t => !faite(t) && cible(t));
  $('plan').innerHTML = `<h2>${d.d === jourDe() ? 'Aujourd\'hui' : d.j}</h2><div class="jours" role="tablist" aria-label="Jours de préparation">${JOURS.map((x, i) => { const n = x.l.filter(faite).length; return `<button role="tab" aria-selected="${x === d}" data-jour="${i}"><b>${x.c}</b><span>${n === x.l.length ? 'fini' : `${n} sur ${x.l.length}`}</span></button>`; }).join('')}</div><p class="mut">${charge(d, d === auj && d.d === jourDe())}</p>${lignes(d.l)}${d === auj && hier.length ? `<details><summary>À rattraper des jours d'avant (${hier.length})</summary><div>${lignes(hier)}</div></details>` : ''}`;
};
// durée prévue d'une journée, et temps déjà passé
const charge = (d, auj) => { const s = tempsJour(d.d), t = s < 60 ? d.du : d.du.startsWith('environ') ? `${hm(s)} de travail sur ${d.du}` : `${d.du}, ${hm(s)} de travail`; return auj && s < 60 ? `${d.j}, ${t}` : t[0].toUpperCase() + t.slice(1); };
const lignes = l => `<ul class="taches">${l.map(t => { const a = tache(t), f = faite(t), auto = a && a[0] === a[1], c = cible(t); return `<li class="${f ? 'ok' : ''}"><input type="checkbox" id="t-${t.k}" data-tache="${t.k}" ${f ? 'checked' : ''} ${auto ? 'disabled' : ''} aria-label="${ech(t.t)}">${c ? `<a ${vers(c)}>${t.t}</a>` : `<label for="t-${t.k}">${t.t}</label>`}<span class="mut nw">${a && a[1] > 1 && !f ? `${a[0]} sur ${a[1]}` : ''}</span></li>`; }).join('')}</ul>`;

// ---- journal
const ligneJ = e => {
  const p = PAS[e.pas || e.id];
  if (e.k === 'lu') return [p?.t || 'Page', 'lu', 1];
  if (e.k === 'oral') return [p?.t || 'Oral', 'fait', 1];
  if (e.k === 'serie') return [e.pas ? p?.t : e.id === 'erreurs' ? 'Mes erreurs' : nom(e.id), `${e.ok} sur ${e.n}`, e.ok / e.n >= .8];
  if (e.k === 'exo') return [`Poutres, niveau ${e.id}`, e.ok ? `réussi en ${duree(e.s)}` : 'terminé avec de l\'aide', e.ok];
  if (e.k === 'niveau') return [`Niveau ${e.id} de poutres`, 'validé', 1];
  if (e.k === 'examen') return [`Examen blanc : ${EX[e.id]?.nom || ''}`, `${Math.round(e.ok / e.n * 100)} %`, e.ok / e.n >= .8];
  return ['', '', 0];
};
const journal = l => `<ul class="jl">${l.map(e => { const [t, r, ok] = ligneJ(e); return `<li class="${ok ? 'ok' : ''}"><time>${new Date(e.t).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</time><span>${t}</span><b>${r}</b></li>`; }).join('')}</ul>`;
const fait = () => {
  const l = S.j.filter(e => jourDe(new Date(e.t)) === jourDe());
  $('fait').innerHTML = `<h2>Fait aujourd'hui</h2>${l.length ? journal(l.slice(-7).reverse()) : '<p>Rien encore. Ta première série ou ton premier exercice s\'inscrira ici, avec l\'heure et le résultat.</p>'}<p><a href="#bilan">${l.length > 7 ? `Voir les ${l.length} lignes du jour et ` : 'Voir '}tout mon bilan</a></p>`;
};

// ---- une branche : ses étapes dans l'ordre
const boutonPas = p => p.h ? `href="#${p.h}"` : `href="#" data-pas="${p.id}"`;
const branche = b => {
  const v = deBranche(b), s = b.pas.find(p => !acquis(p)), i = BRANCHES.indexOf(b), z = BRANCHES[(i + 1) % BRANCHES.length];
  page(fil(['accueil', 'Mon arbre']), b.t, b.d, `<ol class="pas">${b.pas.map(p => { const [a, t] = avance(p), ici = p === s; return `${p.g ? `<li class="gr"><h2>${p.g}</h2></li>` : ''}<li class="${a >= 1 ? 'ok' : ''}${ici ? ' ici' : ''}"><a ${boutonPas(p)}>${puce(p, s)}<span class="tt"><b>${p.t}</b><span class="mut">${p.ty}${p.mn ? `, ${p.mn} min` : ''}</span></span>${p.niv && a < 1 ? trois(S.niv[p.niv]?.ok || 0) : `<span class="rr">${t}</span>`}${ici ? `<span class="btn go">${a > 0 ? 'Continuer' : 'Commencer'}</span>` : ''}</a></li>`; }).join('')}</ol>
<div class="pied">${b.id === 'niveaux' ? '<a class="btn" href="#melange">Mélange, niveau surprise</a>' : b.id === 'methodes' ? '<a class="btn g" href="#m-poutres">Les 20 méthodes</a>' : b.id === 'plans' ? '<a class="btn g" href="#plans">Voir les cinq plans</a>' : ''}<a class="btn g" href="#b-${z.id}">Branche suivante : ${z.t}</a></div>`,
    `<div class="av"><b>${pc(v.p)}</b><span>${pl(v.ok, 'étape acquise').replace('étape acquises', 'étapes acquises')} sur ${v.n}${tempsBranche(b.id) >= 60 ? `<small>${hm(tempsBranche(b.id))} de travail</small>` : ''}</span></div><div class="grande" id="grande"></div>`);
  dessinerBranche(b, s);
};
const dessinerBranche = (b, s) => { const z = $('grande'); if (!z) return; z.dataset.b = b.id; const w = Math.min(z.clientWidth, 1100); z.dataset.w = w; z.innerHTML = rameau(b, w, s ?? b.pas.find(p => !acquis(p)), true); };

// ---- toutes les séries et tous les exercices
const ligneTh = (t, sous, p, att, mot = 'Série') => `<div class="th"><div><b>${t}</b> <span class="mut">${sous}</span></div><span class="bar"><i style="width:${p * 100}%"></i></span><button class="btn g" ${att} aria-label="${mot} : ${t}">${mot}</button></div>`;
const exercices = () => {
  const n = erreurs().length, bq = k => ligneTh(B[k].nom, `${T[k].filter(i => S.a[i] === 1).length} sur ${T[k].length}`, T[k].filter(i => S.a[i] === 1).length / T[k].length, `data-t="${k}"`), gen = k => { const p = Object.values(PAS).find(x => x.gen === k), a = avance(p); return ligneTh(nom(k), a[1] ? a[1] + ' derniers' : k === 'fonc' ? `${Object.keys(SCENES).length} pièces, deux logiciels` : 'valeurs nouvelles à chaque fois', a[0], `data-t="${k}"`); };
  page('', 'Exercices', 'Tout est ici, sans passer par l\'arbre. Les questions ratées reviennent en premier.', `
<div class="row"><button class="btn ${n ? 'go' : 'g'}" data-err="1" ${n ? '' : 'disabled'}>${n ? `Revoir mes erreurs (${n})` : 'Aucune erreur à revoir'}</button><button class="btn" data-x="sprint">Sprint poutres, 6 min</button></div>
<h2>Poutres par niveaux</h2><div class="nivs">${NIVEAUX.map((v, i) => { const o = S.niv[i + 1]?.ok || 0; return `<a class="${o >= 3 ? 'ok' : ''}" href="#niveau-${i + 1}"><b class="num">${i + 1}</b><span><b>${v.t}</b>${trois(o)}</span></a>`; }).join('')}<a href="#melange"><b class="num">?</b><span><b>Mélange</b><span class="mut">Niveau surprise</span></span></a></div>
<div class="two"><div><h2>Au hasard, sans fin</h2>${['calculs', 'poutres', 'diag', 'mental', 'fonc', 'masse', 'vues'].map(gen).join('')}<h2>Plans</h2>${BR.plans.pas.filter(p => p.pl !== undefined).map(p => ligneTh(p.t, avance(p)[1], avance(p)[0], `data-pas="${p.id}"`, 'Lire')).join('')}</div>
<div><h2>Questions de mécanique</h2>${['rdm', 'meth', 'stat', 'dessin', 'sym', 'cao', 'mat', 'elem', 'fab', 'calc', 'dyn'].map(bq).join('')}</div></div>
<h2>Anglais</h2><div class="two"><div>${['gram', 'voc'].map(bq).join('')}</div><div>${['lire', 'ecoute'].map(bq).join('')}</div></div><div class="row">${BR.oral.pas.map(p => `<a class="btn g" href="#${p.h}">${p.t}</a>`).join('')}</div>`);
};

// ---- examens
const examens = () => { const pro = Object.keys(EX).find(k => meilleur(k) < 0); page('', 'Examens blancs', 'Comme sur Maki, chaque activité a son chronomètre. Tu peux souffler entre deux activités, mais pas pendant. La correction arrive à la fin.', `
<div class="exs">${Object.entries(EX).map(([k, x]) => { const m = meilleur(k); return `<div class="exam"><svg viewBox="0 0 44 44" width="56" height="56" aria-hidden="true"><g class="fruit ${m >= 80 ? 'ok' : m >= 0 ? 'mi' : ''}"><circle cx="22" cy="24" r="17"/>${m >= 0 ? `<text x="22" y="29.5">${m}</text>` : ''}</g><path class="tige" d="M22 7Q23 3 28 2"/></svg><div><h2>${x.nom}</h2><p class="mut">${x.txt}</p></div><button class="btn ${k === pro ? 'go' : 'g'}" data-x="${k}">${m < 0 ? 'Commencer' : 'Refaire'}</button></div>`; }).join('')}</div>
<p>Le chiffre dans le fruit est ton meilleur score. Vise 80 % : c'est un repère, le vrai seuil n'est pas connu. Une partie des questions vient des séries, donc ton premier passage est le plus fiable.</p>${histoire()}
<h2>Le jour des tests</h2><p>Matériel, règles de Maki, gestion du temps, quoi faire en cas de bug.</p><a class="btn g" href="#jour-j">Lire les conseils du jour J</a>`); };
const histoire = () => S.ex.length ? `<h2>Mes résultats</h2><table>${S.ex.slice(-12).reverse().map(r => `<tr><td>${r.d}</td><td>${EX[r.x]?.nom || ''}</td><td>${r.s} %</td></tr>`).join('')}</table>` : '';

// ---- bilan
// version en ligne sur GitHub : comment l'installer sur le téléphone
const ENLIGNE = /(\.github\.io|^localhost)$/.test(location.hostname);
const appli = () => !ENLIGNE || navigator.standalone || matchMedia('(display-mode:standalone)').matches ? '' : '<h2>Sur ton téléphone</h2><p>Sur iPhone, dans Safari : bouton Partager, puis « Sur l\'écran d\'accueil ». Le site s\'ouvre alors comme une appli, même sans réseau. Utilise ensuite toujours cette icône, car sa progression est gardée à part de celle de Safari.</p>';
const bilanPage = () => {
  const g = deCote(), i = palier(g.p), f = faibles().slice(0, 3), n = erreurs().length, js = [...new Set(S.j.map(e => jourDe(new Date(e.t))))].reverse();
  page('', 'Mon bilan', `${pl(g.ok, 'étape acquise').replace('étape acquises', 'étapes acquises')} sur ${g.n}, soit ${pc(g.p)} de l'arbre.`, `
${bilanTemps()}
<h2>Ta finition : ${PALIERS[i].n.toLowerCase()}</h2><p>Comme une pièce qu'on usine : plus tu t'entraînes, plus la surface devient lisse.</p><div class="gamme">${PALIERS.map((x, j) => `<div class="${j <= i ? 'on' : ''}${j === i ? ' ici' : ''}"><span class="pq" style="--pas:${[9, 7, 5, 3.6, 2.6, 0][j]}px"><i></i></span><b>${x.n}</b><span class="mut">Ra ${x.ra}, dès ${pc(x.p)}</span></div>`).join('')}</div>
<div class="two"><div><h2>Branche par branche</h2>${BRANCHES.map(b => { const v = deBranche(b); return `<a class="lb" href="#b-${b.id}"><b>${b.t}${tempsBranche(b.id) >= 60 ? `<small>${hm(tempsBranche(b.id))}</small>` : ''}</b><span class="bar"><i style="width:${v.p * 100}%"></i></span><span class="nw">${v.ok}/${v.n}</span></a>`; }).join('')}${horsBranches()}</div>
<div><h2>À revoir</h2><div class="row"><button class="btn ${n ? 'go' : 'g'}" data-err="1" ${n ? '' : 'disabled'}>${n ? `Revoir mes erreurs (${n})` : 'Aucune erreur à revoir'}</button></div>${f.length ? f.map(([k, v]) => `<p class="faible">${nom(k)} : ${pc(v)} de réussite</p>${lien(LK[k].find(x => typeof x !== 'number' || !S.l[x]) ?? LK[k][0])}`).join('') : `<p>${['rdm', 'dessin', 'mat', 'elem', 'fab', 'calc'].some(k => note(k) !== null) ? 'Aucun thème testé n\'est sous 80 %.' : 'Passe le diagnostic : tes points faibles apparaîtront ici, avec le cours à lire.'}</p>`}${histoire()}</div></div>
<h2>Journal</h2>${js.length ? js.map((d, k) => { const l = S.j.filter(e => jourDe(new Date(e.t)) === d); return `<details ${k ? '' : 'open'}><summary>${new Date(d + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })} <span class="mut">${pl(l.length, 'ligne')}</span></summary><div>${journal(l.reverse())}</div></details>`; }).join('') : '<p>Chaque série, exercice et cours lu s\'inscrira ici.</p>'}
${appli()}<h2>Ma progression</h2><p id="synchro">${Sync.texte()}</p><div class="row"><button class="btn g" data-sauve="copier">Copier ma progression</button><button class="btn g" data-sauve="coller">Coller une progression</button><button class="lien" data-sauve="zero">Tout effacer</button></div><div id="sauve"></div>
<details><summary>Nouveautés du site</summary><div>${NOUVEAUTES.map(([d, l]) => `<h3>${d}</h3><ul>${l.map(x => `<li>${x}</li>`).join('')}</ul>`).join('')}</div></details>`);
};
const sauvegarde = a => {
  const z = $('sauve');
  if (a === 'copier') { const t = JSON.stringify(S); z.innerHTML = '<label for="zs">Copie ce texte, puis colle-le sur l\'autre appareil.</label><textarea id="zs" readonly></textarea><p id="zm" class="mut"></p>'; $('zs').value = t; $('zs').select(); navigator.clipboard?.writeText(t).then(() => { $('zm').textContent = 'Copié.'; }, () => { $('zm').textContent = 'Sélectionne tout le texte et copie-le.'; }); }
  if (a === 'coller') { z.innerHTML = '<label for="zs">Colle ici le texte copié sur l\'autre appareil.</label><textarea id="zs"></textarea><div class="row"><button class="btn" data-sauve="reunir">Réunir les deux progressions</button></div><p id="zm" class="mut"></p>'; $('zs').focus(); }
  if (a === 'reunir') { try { const x = JSON.parse($('zs').value); if (!x || typeof x !== 'object' || !x.a) throw 0; S = reunir(S, { ...x, z: S.z }); save(); bilanPage(); scrollTo(0, 0); } catch (e) { $('zm').textContent = 'Ce texte n\'est pas une progression. Copie-le en entier, de la première à la dernière accolade.'; } }
  if (a === 'zero') z.innerHTML = '<p><b>Effacer toutes tes réponses, tes niveaux et ton journal ?</b> C\'est définitif, sur tous tes appareils.</p><div class="row"><button class="btn rouge" data-sauve="oui">Oui, tout effacer</button><button class="btn g" data-sauve="non">Garder ma progression</button></div>';
  if (a === 'non') z.innerHTML = '';
  if (a === 'oui') { S = vide(); S.z = Date.now(); save(); E = null; garderExo(); location.hash = 'accueil'; }
};

// ---- navigation
const PAGES = { accueil, planning: accueil, exercices, entrainement: exercices, cours: sommaire, methodes: sommaire, plans: plansPage, examens, bilan: bilanPage, anglais: () => branche(BR.grammaire), niveaux: () => branche(BR.niveaux), melange: () => niveau(0, true), pieges: piegesPage, mail: mailPage, 'jour-j': jourJPage, 'm-carte': cartePage, 'm-torseurs': torseurs, 'm-poutres': poutresPage, 'm-cas': casPage, 'm-formules': formules, 'm-rapide': rapide };
const ONGLET = h => /^(exercices|entrainement|niveau|melange|plans$)/.test(h) ? 'exercices' : /^(cours|lecon|poutre|m-|methodes|pieges)/.test(h) ? 'cours' : /^(examens|jour-j)/.test(h) ? 'examens' : h === 'bilan' ? 'bilan' : 'accueil';
let premier = true, avantH = '';
const route = () => {
  const h = location.hash.slice(1) || 'accueil', r = /^(niveau|poutre|lecon|oral)-(\d+)$/.exec(h), n = r && +r[2];
  clearInterval(tick); clearInterval(ot);
  if (h === 'quiz') {
    if (!R) try { R = JSON.parse(sessionStorage.getItem('prepa-quiz')); } catch (e) { R = null; }
    if (!R) { location.replace('#accueil'); return; }
    vueQuiz(); if (avantH !== h) scrollTo(0, 0);
  } else {
    if (h.startsWith('b-') && BR[h.slice(2)]) branche(BR[h.slice(2)]);
    else if (r?.[1] === 'niveau' && NIVEAUX[n - 1]) niveau(n);
    else if (r?.[1] === 'poutre' && METH[n - 1]) methode(n - 1);
    else if (r?.[1] === 'lecon' && LECONS[n - 1]) lecon(n - 1);
    else if (r?.[1] === 'oral' && O[n - 1]) oralPage(n - 1);
    else if (h.startsWith('cours-') && COURS.some(c => c[0] === h.slice(6))) chap(h.slice(6));
    else (PAGES[h] || accueil)();
    if (!premier) { scrollTo(0, 0); $('vue').focus({ preventScroll: true }); }
  }
  const o = ONGLET(h); document.querySelectorAll('.onglets a').forEach(a => a.getAttribute('href') === '#' + o && h !== 'quiz' ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  document.body.classList.toggle('en-quiz', h === 'quiz'); $('dj').textContent = dJ();
  premier = false; avantH = h;
};
// après une synchronisation : on redessine, sauf au milieu d'un exercice
const rafraichir = () => { const h = location.hash.slice(1); if (h === 'quiz' || /^(niveau-|melange|mail|oral-)/.test(h)) return; const y = scrollY; premier = true; route(); scrollTo(0, y); };

document.addEventListener('click', e => {
  const t = e.target.closest('button,a'); if (!t) return;
  const d = t.dataset;
  if (t.getAttribute('href') === '#') e.preventDefault();
  if (clicQuiz(t) || clicExo(t)) return;
  if (d.t) return serie(d.t);
  if (d.x) return examen(d.x);
  if (d.pas) return lancer(PAS[d.pas]);
  if (d.err) return revoir();
  if (d.saut) return $(d.saut).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  if (d.fini) { const p = PAS[d.fini], k = p.lu ?? p.or, n = p.b.pas[p.i + 1]; if (!S.l[k]) { S.l[k] = 1; noter(p.or ? 'oral' : 'lu', { id: p.id }); } if (n?.h) location.hash = n.h; else location.hash = 'b-' + p.b.id; return; }
  if (d.nonlu) { const p = PAS[d.nonlu]; S.l[p.lu ?? p.or] = 0; delete S.vu[p.id]; save(); return route(); }
  if (d.lu) { S.l[d.lu] = S.l[d.lu] ? 0 : 1; save(); t.textContent = S.l[d.lu] ? 'Marquer comme non lu' : 'Marquer comme lu'; return; }
  if (d.z) return zoom(+d.z, t.closest('.feuille'));
  if (d.jour) { jourVu = +d.jour; return planning(); }
  if (d.cas) { ci = +d.cas; casVue(); if (innerWidth < 800) $('cz').scrollIntoView(); return; }
  if (d.lt) { $('lia').innerHTML = LIAIS(d.lt); $('lch').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === t)); return; }
  if (d.parler) return parler(+d.parler);
  if (d.sauve) return sauvegarde(d.sauve);
  if (t.hash && t.hash === location.hash && t.hash !== '#quiz') route();
});
document.addEventListener('change', e => { const k = e.target.dataset?.tache; if (k) { S.p[k] = e.target.checked ? 1 : 0; save(); planning(); } });
document.addEventListener('input', e => { const i = e.target.id; if (i === 'rep') apercu(); else if (i === 'fq') formL(e.target.value); else if (/^v[af][xyz]$/.test(i)) vecR(); else if (['cv', 'cl', 'cb', 'ch'].includes(i) && $('cr')) { if (i !== 'cv') { S.k[i] = e.target.value; save(); } casCalc(); } });
document.addEventListener('submit', e => { e.preventDefault(); if (e.target.id === 'fx') verifier(); });
document.addEventListener('pointerdown', e => { if (e.target.closest('[data-op]')) e.preventDefault(); });
addEventListener('hashchange', route);
let larg = 0;
const taille = new ResizeObserver(() => { if (innerWidth === larg) return; larg = innerWidth; dessinerArbre(); const g = $('grande'); if (g && +g.dataset.w !== Math.min(g.clientWidth, 1100)) dessinerBranche(BR[g.dataset.b]); });

// typographie : pas de nombre, d'unité ni de ponctuation seuls en début de ligne
const typo = el => {
  if (el.nodeType === 3) { const v = el.nodeValue, n = v.replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u202f').replace(/ (?=[:;?!%»])/g, '\u00a0').replace(/« /g, '«\u00a0').replace(/ (?=[÷×] )/g, '\u00a0').replace(/(\d) (?=(?:mm|cm|m|N|kN|MPa|GPa|Hz|kg|kW|W|bar|µm|s|h|min|rad|tr)(?![a-zà-ÿ]))/g, '$1\u00a0'); if (n !== v) el.nodeValue = n; }
  else if (el.nodeType === 1 && !['SCRIPT', 'STYLE', 'TEXTAREA'].includes(el.tagName)) el.childNodes.forEach(typo);
};
const typoObs = new MutationObserver(l => l.forEach(m => m.addedNodes.forEach(typo)));
typoObs.observe($('vue'), { childList: true, subtree: true });

route();
taille.observe(document.body);
Sync.ouvrir(rafraichir);
if (ENLIGNE && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
