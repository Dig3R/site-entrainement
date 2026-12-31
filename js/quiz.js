// Séries et examens : tirage des questions, chronomètre, correction.
const mix = a => { a = [...a]; for (let i = a.length; i > 1;) { const j = Math.random() * i-- | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const estEn = k => B[k]?.ex === 'en';
const nom = k => B[k]?.nom || { calculs: 'Calculs de mécanique', vues: 'Vues et perspectives', poutres: 'Calculs rapides de poutres', mental: 'Calcul mental', diag: 'Diagrammes de moment', fonc: 'Pièces 3D, quelle fonction', masse: 'Masse, volume et tôle', sens: 'Mécanique en images' }[k];
// en milieu de phrase : minuscule, sauf pour un sigle
const milieu = s => /^[A-Z]{2}/.test(s) ? s : s[0].toLowerCase() + s.slice(1);
const GEN = { vues: VUES, poutres: POUTRES, mental: MENTAL, diag: DIAG, calculs: CALCS, fonc: FONC, masse: MASSE, sens: SENS };
let R = null, tick, nt = 0;
const get = id => Q[id] || R?.tmp?.[id];
// questions tirées au hasard : elles vivent dans la série, avec leur figure déjà dessinée
const tmp = (r, l) => l.map(q => { const id = 'z' + nt++ + '-' + Date.now() % 1e6; (r.tmp ??= {})[id] = { id, ...q, f: typeof q.f === 'function' ? { h: q.f() } : q.f }; return id; });
// points d'une question, comme sur Maki : une seule bonne réponse, 1 ou 0. Plusieurs (q.m bonnes, placées en premier) :
// part des bonnes cochées, moins un demi-point par mauvaise case, jamais sous zéro.
const points = id => { const m = get(id).m, v = R.rep[id]; return !m ? +(v === 0) : !v ? 0 : Math.max(0, v.filter(j => j < m).length / m - v.filter(j => j >= m).length / 2); };
const juste = id => points(id) === 1;
const total = l => Math.round(l.reduce((a, i) => a + points(i), 0) * 10) / 10;
const nb1 = x => x.toLocaleString('fr-FR', { maximumFractionDigits: 1 });
// a-t-on répondu ? à l'entraînement, une question à plusieurs réponses doit être validée
const repondu = id => R.mode === 't' && get(id).m ? !!R.val?.[id] : R.rep[id] !== undefined;
// ratées d'abord, puis jamais vues, puis justes ; les questions d'un même texte restent ensemble
const rang = id => S.a[id] === 0 ? 0 : S.a[id] === undefined ? 1 : 2;
const pick = (k, n, pri = true, dans) => {
  const ids = dans || T[k];
  if (Q[ids[0]].g) {
    const gs = mix([...new Set(ids.map(i => Q[i].g))]), sc = g => Math.min(...ids.filter(i => Q[i].g === g).map(rang)), r = [];
    if (pri) gs.sort((a, b) => sc(a) - sc(b));
    for (const g of gs) { if (r.length >= n) break; r.push(...ids.filter(i => Q[i].g === g)); }
    return r;
  }
  const r = mix(ids); if (pri) r.sort((a, b) => rang(a) - rang(b));
  return mix(r.slice(0, n));
};

// ---- lancer
const start = r => {
  Object.assign(r, { de: r.de || (location.hash === '#quiz' ? '#accueil' : location.hash || '#accueil'), b: 0, i: 0, rep: {}, ord: {}, t0: Date.now(), av: Object.fromEntries(BRANCHES.map(b => [b.id, deBranche(b).p])) });
  r.blocs.forEach(b => b.ids.forEach(i => { const q = Q[i] || r.tmp[i]; r.ord[i] = q.od || mix(q.o.map((_, j) => j)); }));
  r.go = r.mode === 't'; R = r; S.t.wx = '';
  if (location.hash === '#quiz') route(); else location.hash = 'quiz';
};
const serie = (k, n = 10, de = '') => { const r = { mode: 't', de, cle: k, titre: nom(k) }; r.blocs = [{ nom: nom(k), ids: GEN[k] ? tmp(r, GEN[k](n)) : pick(k, n) }]; start(r); };
// d'une étape, on revient à son thème quand on arrive d'une page de cours
const lancer = p => {
  const de = parPage(location.hash.slice(1)) ? '#b-' + p.b.id : '';
  if (p.gen || p.bq) return serie(p.gen || p.bq, 10, de);
  const ids = idsDe(p);
  start({ mode: 't', de, cle: p.pl !== undefined ? 'plan' : p.lot?.[0] || (p.au ? 'ecoute' : 'lire'), pas: p.id, titre: p.t, blocs: [{ nom: p.t, ids: p.lot ? mix(ids) : ids }] });
};
const erreurs = () => Object.keys(S.a).filter(i => S.a[i] === 0 && Q[i]);
const revoir = () => start({ mode: 't', cle: 'erreurs', titre: 'Mes erreurs', blocs: [{ nom: 'Mes erreurs', ids: erreurs().sort().slice(0, 20) }] });

// morceaux de la banque à plusieurs réponses, par sujet
const MU = { cao: [0, 8], cot: [8, 14], fab: [14, 19], mat: [19, 24], elem: [24, 29] };
const mu = (k, n) => pick('multi', n, false, T.multi.slice(...MU[k]));
const planAuHasard = min => { const p = Math.random() * 5 | 0; return { nom: 'Lecture de plan : ' + B.plan.plans[p][0], min, ids: T.plan.filter(x => Q[x].pl === p) }; };
const EX = {
  cao: { nom: 'CAO, plans et cotation', txt: '32 questions, 30 min', f: r => [{ nom: 'CAO', min: 10, ids: mix([...pick('cao', 6, false), ...tmp(r, [...FONC(3), ...MASSE(1)]), ...mu('cao', 2)]) }, planAuHasard(12), { nom: 'Cotation, symboles et vues', min: 8, ids: mix([...pick('dessin', 4, false), ...pick('sym', 3, false), ...tmp(r, VUES(2)), ...mu('cot', 1)]) }] },
  meca: { nom: 'Conception mécanique', txt: '60 questions, 60 min', f: r => [{ nom: 'CAO', min: 10, ids: [...pick('cao', 5, false), ...tmp(r, [...FONC(3), ...MASSE(1)]), ...mu('cao', 1)] }, planAuHasard(10), { nom: 'Cotation et matériaux', min: 10, ids: [...pick('dessin', 3, false), ...pick('sym', 1, false), ...mu('cot', 1), ...pick('mat', 4, false), ...mu('mat', 1)] }, { nom: 'Résistance des matériaux et calculs', min: 10, ids: [...pick('rdm', 3, false), ...pick('meth', 2, false), ...tmp(r, [...CALCS(2), ...POUTRES(2), ...DIAG(1)])] }, { nom: B.elem.nom, min: 10, ids: [...tmp(r, SENS(3)), ...pick('elem', 6, false), ...mu('elem', 1)] }, { nom: 'Fabrication, éléments finis et logique', min: 10, ids: [...pick('fab', 4, false), ...mu('fab', 1), ...pick('calc', 5, false)] }] },
  en: { nom: 'Anglais', txt: '40 questions et un mail, 35 min', f: () => [{ nom: 'Grammaire et vocabulaire', min: 8, ids: [...pick('gram', 14, false), ...pick('voc', 6, false)] }, { nom: 'Lecture', min: 12, ids: pick('lire', 10, false) }, { nom: 'Écoute', min: 8, ids: pick('ecoute', 10, false) }, { nom: 'Rédaction', min: 7, w: 1, ids: [] }] }
};
// les examens retirés du site gardent leur nom dans les résultats
const nomEx = x => EX[x]?.nom || { diag: 'Diagnostic', plans: 'Lecture de plans', sprint: 'Sprint poutres' }[x] || '';
const examen = k => { const r = { mode: 'x', x: k, titre: EX[k].nom }; r.blocs = EX[k].f(r); start(r); };

// ---- affichage d'une question
const fig = f => !f ? '' : typeof f === 'function' ? f() : f.h ?? `<svg class="fig" viewBox="0 0 330 128" fill="none" stroke="currentColor" stroke-width="2.5" role="img" aria-label="Schéma"><style>text{fill:currentColor;stroke:none;font:600 16px Barlow,sans-serif}</style>${TRAITS[f]}</svg>`;
const bloc = () => R.blocs[R.b];
const src = q => (q.tx !== undefined && q.k === 'lire' ? (([t, x]) => `<div class="txt" lang="en"><h3>${t}</h3>${x.split('\n\n').map(p => `<p>${p.replace(/\n/g, '<br>')}</p>`).join('')}</div>`)(B.lire.textes[q.tx]) : '') + (q.au ? `<audio controls preload="auto" data-a="${q.au}" src="${window.SON?.[q.au] || `audio/${q.au}.mp3`}"></audio>` : '') + (q.h ? `<div class="piece">${q.h}</div>` : '') + (q.s3 ? `<div class="piece">${SOL3.paire(SCENES[q.s3].a(), SCENES[q.s3].b())}</div>` : '');
const ops = (q, v, show) => q.m ? `<p class="mut">Plusieurs réponses. Une mauvaise case coûte un demi-point.</p>` + R.ord[q.id].map(j => { const x = !!v?.includes(j), b = j < q.m; return `<button class="o mul ${show ? (b ? x ? 'ok' : 'oubli' : x ? 'ko' : '') : ''}" data-r="${j}" ${show ? 'disabled' : ''} aria-pressed="${x}"><i></i><span>${q.o[j]}</span><small>${show && b && !x ? 'oubliée' : show && x && !b ? 'fausse' : ''}</small></button>`; }).join('')
  : `<div class="${q.img ? 'imgs' : ''}">` + R.ord[q.id].map(j => `<button class="o ${show ? (j === 0 ? 'ok' : j === v ? 'ko' : '') : ''}" data-r="${j}" ${show ? 'disabled' : ''} aria-pressed="${j === v}">${q.o[j]}</button>`).join('') + '</div>';
const why = q => `<div class="ex"><p>${q.e}</p>${q.au ? `<p class="sm" lang="en">${window.SCRIPTS[q.au].replace(/\n/g, '<br>')}</p>` : ''}</div>`;
const feuillePlan = i => `<div class="feuille" data-p="${i}"><div class="zo"><b>${B.plan.plans[i][0]}</b><span><button data-z="-1" aria-label="Réduire">−</button><button data-z="1" aria-label="Agrandir">+</button></span></div><div class="scr" tabindex="0" aria-label="Plan, faire défiler pour voir le reste">${B.plan.plans[i][2]()}</div></div>`;
const zoom = (d, f) => { const s = f.querySelector('.scr'), g = s.firstElementChild, w = g.getBoundingClientRect().width, n = Math.max(s.clientWidth, Math.min(1700, w * (d > 0 ? 1.3 : 1 / 1.3))), cx = (s.scrollLeft + s.clientWidth / 2) / w, cy = (s.scrollTop + s.clientHeight / 2) / g.getBoundingClientRect().height; g.style.width = n + 'px'; g.style.minWidth = 0; s.scrollLeft = cx * n - s.clientWidth / 2; s.scrollTop = cy * g.getBoundingClientRect().height - s.clientHeight / 2; };
const suiteJustes = () => { const l = bloc().ids.slice(0, R.i + 1).filter(repondu); let n = 0; while (n < l.length && juste(l[l.length - 1 - n])) n++; return n; };
const garderQuiz = () => { try { sessionStorage.setItem('prepa-quiz', JSON.stringify(R)); } catch (e) {} };
// série commencée et pas finie, même après un rechargement
const enPause = () => { try { const r = R || JSON.parse(sessionStorage.getItem('prepa-quiz')); return r && !r.fin && r.blocs ? r : null; } catch (e) { return null; } };
const quitter = '<button class="croix" data-c="quit" aria-label="Quitter la série"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 3l14 14M17 3L3 17"/></svg></button>';
// la question en cours ; garde le plan et le son en place d'une question à l'autre
const vueQuiz = () => {
  clearInterval(tick); garderQuiz();
  if (R.fin) return bilan();
  const b = bloc(), z = $('quiz') || (rendre('<div id="quiz" class="w"></div>', 'focus'), $('quiz'));
  if (!R.go) { z.className = 'w'; z.innerHTML = `<div class="haut-q">${quitter}<span class="mut">${R.titre}, activité ${R.b + 1} sur ${R.blocs.length}</span></div><h1>${b.nom}</h1><p>${b.w ? 'Un mail à rédiger' : b.ids.length + ' questions'}, ${b.min} minutes. Le chronomètre part quand tu cliques.</p><button class="btn go" data-c="go">Lancer l'activité</button>`; return; }
  const clk = b.min ? '<span class="clock" id="clk"></span>' : '';
  if (b.w) { z.className = 'w'; z.innerHTML = `<div class="haut-q">${quitter}${clk}</div>${wbox('wx')}<button class="btn go" data-c="end">Terminer</button>`; bindW('wx'); return clock(); }
  const q = get(b.ids[R.i]), v = R.rep[q.id], sh = R.mode === 't' && repondu(q.id), der = R.i === b.ids.length - 1, keep = z.querySelector('audio'), same = keep && q.au && keep.dataset.a === q.au, ks = z.querySelector('.feuille'), sp = ks && q.pl !== undefined && ks.dataset.p === String(q.pl), n = suiteJustes();
  const seg = `<div class="seg" role="img" aria-label="Question ${R.i + 1} sur ${b.ids.length}">${b.ids.map((x, i) => `<i class="${!repondu(x) ? '' : R.mode === 't' ? (juste(x) ? 'ok' : 'ko') : 'fait'}${i === R.i ? ' ici' : ''}"></i>`).join('')}</div>`;
  z.className = 'w' + (q.pl !== undefined ? ' duo' : '');
  z.innerHTML = `<div class="haut-q">${quitter}${seg}${clk || `<span class="nw mut">${R.i + 1} sur ${b.ids.length}</span>`}</div>${q.pl !== undefined ? feuillePlan(q.pl) : ''}<div class="col">${src(q)}<p class="q" ${estEn(q.k) && q.k !== 'voc' ? 'lang="en"' : ''}>${q.q}</p>${fig(q.f)}<div>${ops(q, v, sh)}</div>${sh ? (q.m ? `<p class="pts${juste(q.id) ? ' oui' : ''}">${nb1(points(q.id))} point${points(q.id) > 1 ? 's' : ''} sur 1</p>` : n >= 3 && v === 0 ? `<p class="file-ok">${n} d'affilée</p>` : '') + why(q) : ''}<div class="row pied-q">${R.i && R.mode === 'x' ? '<button class="btn g" data-c="prev">Précédente</button>' : ''}${q.m && R.mode === 't' && !sh ? `<button class="btn go" data-c="val" ${v?.length ? '' : 'disabled'}>Valider</button>` : der ? `<button class="btn go" data-c="end" ${R.mode === 't' && !sh ? 'disabled' : ''}>Terminer</button>` : `<button class="btn go" data-c="next" ${R.mode === 't' && !sh ? 'disabled' : ''}>Suivante</button>`}</div>${R.mode === 'x' ? `<div class="dots">${b.ids.map((x, i) => `<button data-g="${i}" class="${R.rep[x] !== undefined ? 'd' : ''}" ${i === R.i ? 'aria-current="true"' : ''}>${i + 1}</button>`).join('')}</div>` : ''}</div>`;
  if (sp) { const f = z.querySelector('.feuille'), x = ks.querySelector('.scr'), l = x.scrollLeft, h = x.scrollTop; f.replaceWith(ks); x.scrollLeft = l; x.scrollTop = h; }
  if (same) z.querySelector('audio').replaceWith(keep);
  if (b.min) clock();
};
const clock = () => { const f = () => { const r = Math.max(0, Math.ceil((R.end - Date.now()) / 1e3)), c = $('clk'); if (c) { c.textContent = `${r / 60 | 0}:${pad(r % 60)}`; c.classList.toggle('peu', r < 60); } if (!r) { clearInterval(tick); finBloc(); } }; tick = setInterval(f, 250); f(); };
const finBloc = () => {
  if (R.b < R.blocs.length - 1) { R.b++; R.i = 0; R.go = false; }
  else {
    R.fin = true;
    const all = R.blocs.flatMap(b => b.ids), ok = total(all); R.s = Math.round(ok / all.length * 100);
    if (R.mode === 'x') { all.forEach(i => { if (Q[i]) S.a[i] = juste(i) ? 1 : 0; }); S.ex.push({ d: new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }), x: R.x, s: R.s, q: Date.now() }); noter('examen', { id: R.x, ok, n: all.length }); }
    else noter('serie', { id: R.cle, pas: R.pas, ok, n: all.length });
  }
  vueQuiz(); scrollTo(0, 0);
};
// ce qui a poussé sur l'arbre pendant la série
const pousse = av => { const l = BRANCHES.map(b => [b, av[b.id] ?? 0, deBranche(b).p]).filter(([, x, y]) => y - x > .004); return l.length ? `<div class="pousse"><h2>Ton arbre a poussé</h2>${l.map(([b, x, y]) => `<a href="#b-${b.id}"><b>${b.t}</b><span class="bar"><i style="width:${x * 100}%"></i><i class="plus" style="left:${x * 100}%;width:${(y - x) * 100}%"></i></span><span class="nw">${pc(x)} à ${pc(y)}</span></a>`).join('')}</div>` : ''; };
const bilan = () => {
  const all = R.blocs.flatMap(b => b.ids), by = {};
  all.forEach(i => { const k = get(i).k; (by[k] ??= [0, 0])[1]++; by[k][0] += points(i); });
  const bad = all.filter(i => !juste(i)), tri = Object.entries(by).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1]), ss = suite();
  const m = R.s >= 80 ? 'Tu es au niveau visé. Garde le rythme et revois tes erreurs.' : R.s >= 60 ? 'Bonne base. Travaille les thèmes les plus bas, puis recommence.' : 'Lis les cours des thèmes les plus bas avant de refaire une série.';
  const cours = [...new Set(tri.filter(([k, v]) => LK[k] && v[0] / v[1] < .8).slice(0, 3).map(([k]) => coursDe(k)))].filter(Boolean); let lg;
  rendre(`<div id="quiz" class="w"><div class="haut-q">${quitter}<span class="mut">${R.titre}</span></div>
<div class="res-q"><div class="big">${R.s} %</div><div><p><b>${all.some(i => get(i).m) ? `${nb1(total(all))} point${total(all) >= 2 ? 's' : ''}` : pl(all.length - bad.length, 'bonne réponse').replace('bonne réponses', 'bonnes réponses')} sur ${all.length}.</b> ${m}</p><div class="row"><a class="btn go" ${vers(ss.c)}>Continuer : ${ss.t}</a>${R.cle && R.cle !== 'erreurs' && (GEN[R.cle] || !R.pas) ? `<button class="btn g" data-t="${R.cle}">Refaire une série</button>` : ''}<a class="btn g" href="#accueil">Voir mon arbre</a></div></div></div>
${pousse(R.av)}
${tri.length > 1 ? `<h2>Par thème</h2>${tri.map(([k, v]) => `<div class="ligne-t"><span>${nom(k)}</span><span class="bar"><i style="width:${v[0] / v[1] * 100}%"></i></span><b>${nb1(v[0])} sur ${v[1]}</b></div>`).join('')}` : ''}
${cours.length ? `<h2>À lire maintenant</h2><div class="chs">${cours.map(lien).join('')}</div>` : ''}
${R.blocs.some(b => b.w) ? `<h2>Ton mail</h2><p lang="en" id="mw" style="white-space:pre-wrap"></p>${CRIT}${exemple(MAIL[1])}` : ''}
${bad.length ? `<h2>À revoir</h2>` + bad.map(i => { const q = get(i), h = q.pl !== undefined ? (q.g !== lg ? feuillePlan(q.pl) : '') : q.g ? (q.g !== lg ? src(q) : '') : src(q); lg = q.g; return `<div class="rev">${h}<p class="q">${q.q}</p>${fig(q.f)}${R.rep[i] === undefined ? '<p class="mut">Pas de réponse</p>' : ''}${ops(q, R.rep[i], true)}${why(q)}</div>`; }).join('') : ''}</div>`, 'focus');
  const w = $('mw'); if (w) w.textContent = S.t.wx || 'Rien écrit.';
};
const quitQuiz = () => { const h = R?.de || '#accueil'; R = null; clearInterval(tick); try { sessionStorage.removeItem('prepa-quiz'); } catch (e) {} location.hash === h ? route() : location.hash = h; };
// clics dans une série
const clicQuiz = t => {
  if (!R || !t.closest('#quiz')) return false;
  const { r, c, g } = t.dataset, b = bloc();
  if ((r !== undefined || c === 'val') && !R.fin) {
    const id = b.ids[R.i], q = get(id);
    if (R.mode === 't' && repondu(id)) return true;
    if (c === 'val') (R.val ??= {})[id] = 1;
    else if (q.m) { const v = R.rep[id] || []; R.rep[id] = v.includes(+r) ? v.filter(j => j !== +r) : [...v, +r]; if (!R.rep[id].length) delete R.rep[id]; }
    else R.rep[id] = +r;
    if (R.mode === 't' && repondu(id)) {
      const ok = juste(id) ? 1 : 0;
      if (Q[id]) S.a[id] = ok;
      else { const n = S.c[q.k] ??= [0, 0]; n[1]++; n[0] += ok; S.g[q.k] = ((S.g[q.k] || '') + ok).slice(-10); }
      save();
    }
    vueQuiz(); if (q.m && c !== 'val') document.querySelector(`#quiz [data-r="${r}"]`)?.focus({ preventScroll: true });
    return true;
  }
  if (g !== undefined) { R.i = +g; vueQuiz(); return true; }
  if (c === 'go') { R.go = true; R.end = Date.now() + b.min * 6e4; vueQuiz(); return true; }
  if (c === 'next') { R.i++; vueQuiz(); if (!get(b.ids[R.i]).g) scrollTo(0, 0); return true; }
  if (c === 'prev') { R.i--; vueQuiz(); return true; }
  if (c === 'end') { finBloc(); return true; }
  if (c === 'quit') { quitQuiz(); return true; }
  return false;
};
