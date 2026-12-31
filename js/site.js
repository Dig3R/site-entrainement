// Accueil en arbre, pages de thème, planning, examens, bilan, et la navigation entre les pages.

// ---- accueil : quoi faire maintenant, l'arbre, la liste du jour
const LEGENDE = [['ok', 'acquis'], ['mi', 'commencé'], ['su', 'maintenant']].map(([k, t]) => `<span><svg viewBox="-12 -29 24 32" width="20" height="26" aria-hidden="true"><g class="f ${k}"><path d="${FEUILLE}"/>${k === 'mi' ? `<path class="d" d="${DEMI}"/>` : ''}<path class="n" d="M0-3V-19"/></g></svg>${t}</span>`).join('');
const accueil = () => {
  const s = suite();
  rendre(`<div class="bande acc"><div class="w acc-l">
<section class="mnt">${repris ? `<p class="repris" role="status">${repris}</p>` : ''}<h1>${s.titre}</h1><a class="suite" ${vers(s.c)}><b>${s.t}</b><small>${s.s}</small></a><a class="tps" id="tps" href="#bilan" aria-label="Temps de travail">${bandeTemps()}</a></section>
<section class="arb" aria-label="Mon arbre"><div class="foret"><div id="ar-meca"></div><div id="ar-en"></div></div><p class="leg">${LEGENDE}</p></section>
<section id="jour"></section></div></div>`, 'v-acc');
  repris = ''; dessinerArbre(); jour();
};
const dessinerArbre = force => {
  const s = suite().c.p;
  for (const c of ['meca', 'en']) { const z = $('ar-' + c); if (!z) return; const w = Math.floor(z.clientWidth / 2); if (!force && z.dataset.w === String(w)) continue; z.dataset.w = w; z.innerHTML = espalier(c, w, s, innerWidth > 1020); }
  const neuves = Object.values(PAS).filter(p => acquis(p) && !S.vu[p.id]);
  if (neuves.length) setTimeout(() => { neuves.forEach(p => S.vu[p.id] = 1); save(); }, 1600);
};
const dJ = () => { const n = Math.round((new Date(TEST + 'T12:00') - new Date(jourDe() + 'T12:00')) / 864e5); return n > 1 ? `Tests dans ${n} jours` : n === 1 ? 'Tests demain' : n === 0 ? 'C\'est aujourd\'hui' : ''; };

// ---- la liste du jour et le planning
const taches = l => `<ul class="taches">${l.map(t => { const a = tache(t), f = faite(t), auto = a && a[0] === a[1], c = cible(t); return `<li class="${f ? 'ok' : ''}"><input type="checkbox" id="t-${t.k}" data-tache="${t.k}" ${f ? 'checked' : ''} ${auto ? 'disabled' : ''} aria-label="${ech(t.t)}">${c ? `<a ${vers(c)}>${t.t}</a>` : `<label for="t-${t.k}">${t.t}</label>`}<span class="mut nw">${a && a[1] > 1 && !f ? `${a[0]} sur ${a[1]}` : ''}</span></li>`; }).join('')}</ul>`;
const charge = d => `${d.l.filter(faite).length} sur ${d.l.length}, ${d.du}`;
const jour = () => {
  const d = duJour(), r = retards(), z = $('jour'); if (!z) return;
  z.innerHTML = `${d ? `<h2>${d.d === jourDe() ? 'Aujourd\'hui' : d.j}</h2><p class="mut">${charge(d)}</p>${taches(d.l)}` : ''}${r.length ? `<details><summary>À rattraper (${r.length})</summary><div>${taches(r)}</div></details>` : ''}<a class="btn g" href="#planning">Voir tous les jours</a>`;
};
const planning = () => page(retour('accueil', 'Mon arbre'), 'Planning', 'Une étape acquise se coche toute seule. Le reste, c\'est toi qui le coches.', JOURS.map(d => `<section class="part"><h2>${d.j}</h2><p class="mut">${charge(d)}${tempsJour(d.d) >= 60 ? `, ${hm(tempsJour(d.d))} de travail` : ''}</p>${taches(d.l)}</section>`).join(''));

// ---- un thème : le cours, les exercices, l'essentiel, toujours dans cet ordre
const PARTS = [['cours', 'Le cours'], ['exos', 'Les exercices'], ['ess', 'L\'essentiel à relire']];
const theme = b => {
  const v = deBranche(b), s = orange(b.pas), z = BRANCHES[(BRANCHES.indexOf(b) + 1) % BRANCHES.length], l = PARTS.filter(([k]) => b.pas.some(p => p.part === k)), t = tempsBranche(b.id);
  page(retour('accueil', 'Mon arbre'), b.t, b.d, `${l.map(([k, n], i) => `<section class="part"><h2>${l.length > 1 ? `<span class="num">${i + 1}</span>` : ''}${n}</h2>${listePas(b.pas.filter(p => p.part === k), s)}</section>`).join('')}
${b.plus ? `<details><summary>Pour aller plus loin</summary><div><p class="mut">Hors programme : ça ne compte pas dans l'arbre.</p>${listePas(b.plus)}<div class="row">${b.liens.map(([h, n]) => `<a class="btn g" href="#${h}">${n}</a>`).join('')}</div></div></details>` : ''}
<a class="apres" href="#b-${z.id}">Thème suivant : ${milieu(z.t)}</a>`, `<div class="grande" id="grande"></div><p class="av">${surN(v)}${t >= 60 ? `, ${hm(t)} de travail` : ''}</p>`);
  dessinerBranche(b, s);
};
const dessinerBranche = (b, s) => { const z = $('grande'); if (!z) return; z.dataset.b = b.id; const w = Math.min(z.clientWidth, 1100); z.dataset.w = w; z.innerHTML = rameau(b, w - 12, s ?? orange(b.pas), true); };

// ---- examens
const examens = () => { const pro = Object.keys(EX).find(k => meilleur(k) < 0); page('', 'Examens blancs', 'Comme sur Maki, chaque partie a son chronomètre. La correction arrive à la fin.', `
<div class="exs">${Object.entries(EX).map(([k, x]) => { const m = meilleur(k); return `<div class="exam"><svg viewBox="0 0 44 44" width="56" height="56" aria-hidden="true"><g class="fruit ${m >= 80 ? 'ok' : m >= 0 ? 'mi' : ''}"><circle cx="22" cy="24" r="17"/>${m >= 0 ? `<text x="22" y="29.5">${m}</text>` : ''}</g><path class="tige" d="M22 7Q23 3 28 2"/></svg><div><h2>${x.nom}</h2><p class="mut">${x.txt}${m >= 0 ? `, meilleur score ${m} %` : ''}</p></div><button class="btn ${k === pro ? 'go' : 'g'}" data-x="${k}">${m < 0 ? 'Commencer' : 'Refaire'}</button></div>`; }).join('')}</div>
<p>Vise 80 %. C'est un repère : le vrai seuil n'est pas connu. Certaines questions viennent des séries, donc ton premier passage est le plus fiable.</p>
${resultats()}<h2>Le jour des tests</h2><p>Le matériel, les règles de Maki, la gestion du temps, quoi faire en cas de bug.</p><a class="btn g" href="#jour-j">Lire les conseils du jour J</a>`); };
const resultats = () => S.ex.length ? `<h2>Mes résultats</h2><table>${S.ex.slice(-12).reverse().map(r => `<tr><td>${r.d}</td><td>${nomEx(r.x)}</td><td>${r.s} %</td></tr>`).join('')}</table>` : '';

// ---- journal
const ligneJ = e => {
  const p = PAS[e.pas || e.id];
  if (e.k === 'lu') return [p?.t || 'Page', 'lu', 1];
  if (e.k === 'oral') return [p?.t || 'Oral', 'fait', 1];
  if (e.k === 'remis') return ['Progression remise à la main', pl(+e.n || 0, 'étape'), 1];
  if (e.k === 'serie') return [e.pas ? p?.t : e.id === 'erreurs' ? 'Mes erreurs' : nom(e.id), `${nb1(e.ok)} sur ${e.n}`, e.ok / e.n >= .8];
  if (e.k === 'exo') return [`Poutres, niveau ${e.id}`, e.ok ? `réussi en ${duree(e.s)}` : 'terminé avec de l\'aide', e.ok];
  if (e.k === 'niveau') return [`Poutres, niveau ${e.id}`, 'validé', 1];
  if (e.k === 'examen') return [`Examen blanc : ${nomEx(e.id)}`, `${Math.round(e.ok / e.n * 100)} %`, e.ok / e.n >= .8];
  return ['', '', 0];
};
const journal = l => `<ul class="jl">${l.map(e => { const [t, r, ok] = ligneJ(e); return `<li class="${ok ? 'ok' : ''}"><time>${new Date(e.t).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</time><span>${t}</span><b>${r}</b></li>`; }).join('')}</ul>`;

// ---- bilan : ce qui reste à revoir, le temps, chaque thème, le journal
// version en ligne sur GitHub : comment l'installer sur le téléphone
const ENLIGNE = /(\.github\.io|^localhost)$/.test(location.hostname);
const appli = () => !ENLIGNE || navigator.standalone || matchMedia('(display-mode:standalone)').matches ? '' : '<details><summary>Installer le site sur ton iPhone</summary><div><p>Dans Safari : bouton Partager, puis « Sur l\'écran d\'accueil ». Le site s\'ouvre alors comme une appli, même sans réseau. Utilise ensuite toujours cette icône, car sa progression est gardée à part de celle de Safari.</p></div></details>';
const bilanPage = () => {
  const g = deCote(), f = faibles().slice(0, 3), n = erreurs().length, js = [...new Set(S.j.map(e => jourDe(new Date(e.t))))].reverse();
  page('', 'Mon bilan', `${surN(g)}, soit ${pc(g.p)} de l'arbre.`, `
<h2>À revoir</h2>${n ? `<button class="btn go" data-err="1">Revoir mes erreurs (${n})</button>` : '<p>Aucune erreur en attente. Une question ratée viendra ici, jusqu\'à ce que tu la réussisses.</p>'}
${f.map(([k, v]) => `<p class="faible">${nom(k)} : ${pc(v)} de réussite. Relis ce cours :</p>${lien(coursDe(k))}`).join('')}
${bilanTemps()}
<h2>Thème par thème</h2>${BRANCHES.map(b => { const v = deBranche(b); return `<a class="lb" href="#b-${b.id}"><b>${b.t}${tempsBranche(b.id) >= 60 ? `<small>${hm(tempsBranche(b.id))}</small>` : ''}</b><span class="bar"><i style="width:${v.p * 100}%"></i></span><span class="nw">${v.ok}/${v.n}</span></a>`; }).join('')}${horsBranches()}
<h2>Journal</h2>${js.length ? js.map((d, k) => { const l = S.j.filter(e => jourDe(new Date(e.t)) === d); return `<details ${k ? '' : 'open'}><summary>${new Date(d + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })} <span class="mut">${pl(l.length, 'ligne')}</span></summary><div>${journal(l.reverse())}</div></details>`; }).join('') : '<p>Chaque cours lu et chaque exercice s\'inscrira ici, avec l\'heure et le résultat.</p>'}
<h2>Ma progression</h2><p id="synchro">${Sync.texte()}</p>
<a class="btn" href="#retrouver">Retrouver ma progression</a>
<details><summary>Passer sur un autre appareil</summary><div><p>Crée un lien qui contient ta progression, puis ouvre-le là-bas. Les deux progressions se réunissent, rien n'est effacé.</p><div class="row"><button class="btn g" data-sauve="copier">Créer le lien</button><button class="btn g" data-sauve="coller">Coller un lien</button></div><div id="sauve"></div></div></details>${appli()}
<details><summary>Nouveautés du site</summary><div>${NOUVEAUTES.map(([d, l]) => `<h3>${d}</h3><ul>${l.map(x => `<li>${x}</li>`).join('')}</ul>`).join('')}</div></details>`);
};
const heure = t => new Date(t).toLocaleString('fr-FR', { weekday: 'long', hour: '2-digit', minute: '2-digit' });
// ce que contient un autre état : [temps, étapes]
const resume = x => { const g = S; S = Object.assign(vide(), x); try { return [hm(secondes()), pl(deCote().ok, 'étape')]; } finally { S = g; } };
const sauvegarde = async a => {
  const z = $('sauve');
  if (a === 'copier') {
    const u = await lienDe();
    z.innerHTML = `<label for="zs">Envoie-toi ce lien, puis ouvre-le sur l'autre appareil.</label><textarea id="zs" readonly></textarea><div class="row"><button class="btn go" data-sauve="${navigator.share ? 'partager' : 'copie'}">${navigator.share ? 'Envoyer le lien' : 'Copier le lien'}</button></div><p id="zm" class="mut"></p>`;
    $('zs').value = u;
  }
  if (a === 'partager') navigator.share({ title: 'Ma progression', url: $('zs').value }).catch(() => {});
  if (a === 'copie') { $('zs').select(); navigator.clipboard?.writeText($('zs').value).then(() => { $('zm').textContent = 'Copié.'; }, () => { $('zm').textContent = 'Sélectionne tout le texte et copie-le.'; }); }
  if (a === 'coller') { z.innerHTML = '<label for="zs">Colle ici le lien créé sur l\'autre appareil.</label><textarea id="zs"></textarea><div class="row"><button class="btn go" data-sauve="reunir">Réunir les deux progressions</button></div><p id="zm" class="mut"></p>'; $('zs').focus(); }
  if (a === 'reunir') { try { reprendre(await deballer($('zs').value)); repris = `C'est réuni : ${resume(S).join(' de travail, ')}.`; location.hash = 'accueil'; } catch (e) { $('zm').textContent = 'Ce lien est incomplet. Copie-le en entier.'; } }
  if (a === 'zero') $('effacer').innerHTML = '<p><b>Effacer toutes tes réponses, tes niveaux, ton temps et ton journal ?</b></p><div class="row"><button class="btn rouge" data-sauve="oui">Oui, tout effacer</button><button class="btn g" data-sauve="non">Garder ma progression</button></div>';
  if (a === 'non') $('effacer').innerHTML = '';
  if (a === 'oui') { dernier = 0; secourir(JSON.stringify(S)); S = vide(); S.z = Date.now(); save(); E = null; garderExo(); location.hash = 'accueil'; }
};
// ---- retrouver : les copies de secours, ou tout recocher à la main
let repris = '';
const retrouver = () => {
  const l = secours(), [t] = resume(S), s = secondes(), fait = p => acquis(p) && !S.f[p.id];
  page(retour('bilan', 'Bilan'), 'Retrouver ma progression', `Pour l'instant : ${t} de travail, ${surN(deCote())}.`, `
${l.length ? `<section class="part"><h2>Reprendre une copie de secours</h2><p class="mut">Le site en fait une toutes les dix minutes. Reprendre une copie n'efface rien.</p><ul class="taches">${l.map((x, i) => { let r = ['', '']; try { r = resume(JSON.parse(x.s)); } catch (e) {} return `<li><span>${heure(x.t)}<br><span class="mut">${r.join(', ')}</span></span><button class="btn g" data-copie="${i}">Reprendre</button></li>`; }).join('')}</ul></section>` : ''}
<section class="part"><h2>Remettre à la main</h2><p>Indique ton temps, coche ce que tu avais fait, puis enregistre tout en bas.</p>
<p class="rt"><label>Temps total<input id="rh" type="number" inputmode="numeric" min="0" max="300" value="${s / 3600 | 0}"> h</label><label><input id="rm" type="number" inputmode="numeric" min="0" max="59" aria-label="Minutes" value="${Math.round(s % 3600 / 60)}"> min</label></p></section>
${BRANCHES.map(b => `<section class="part"><h2>${b.t}</h2><ul class="taches">${b.pas.map(p => `<li class="${fait(p) ? 'ok' : ''}"><input type="checkbox" id="f-${p.id}" data-remis="${p.id}" ${acquis(p) ? 'checked' : ''} ${fait(p) ? 'disabled' : ''}><label for="f-${p.id}">${p.t}</label><span class="mut nw">${p.part === 'cours' ? 'cours' : ''}</span></li>`).join('')}</ul></section>`).join('')}
<div class="pied"><button class="btn go" data-remettre="1">Enregistrer ma progression</button></div>
<div class="part"><button class="lien" data-sauve="zero">Tout effacer et repartir de zéro</button><div id="effacer"></div></div>`);
};
const remettre = () => {
  let n = 0; document.querySelectorAll('[data-remis]:not(:disabled)').forEach(c => { const v = c.checked ? 1 : 0; if (v && !S.f[c.dataset.remis]) n++; if (v || S.f[c.dataset.remis]) S.f[c.dataset.remis] = v; });
  const plus = (+$('rh').value || 0) * 3600 + (+$('rm').value || 0) * 60 - secondes();
  if (plus >= 60) { const h = ((S.h[jourDe()] ??= {}).remis ??= {}); h.remis = (h.remis || 0) + Math.round(plus); }
  noter('remis', { n }); repris = `C'est enregistré : ${resume(S).join(' de travail, ')}.`; location.hash = 'accueil';
};

// ---- navigation
const PAGES = { accueil, planning, cours: sommaire, essentiel: essentielPage, examens, bilan: bilanPage, retrouver, melange: () => niveau(0, true), pieges: piegesPage, mail: mailPage, 'jour-j': jourJPage, 'm-carte': cartePage, 'm-torseurs': torseurs, 'm-poutres': poutresPage, 'm-cas': casPage, 'm-formules': formules, 'm-rapide': rapide };
// adresses d'avant le rangement du 31 décembre
const REDIRIGE = { exercices: 'accueil', entrainement: 'accueil', methodes: 'cours', plans: 'b-plans', anglais: 'b-grammaire', niveaux: 'b-rdm', 'b-methodes': 'b-rdm', 'b-niveaux': 'b-rdm', 'b-statique': 'b-rdm', 'b-mouvement': 'b-calcul' };
const ONGLET = h => /^(cours|essentiel|lecon|poutre|m-|pieges)/.test(h) ? 'cours' : /^(examens|jour-j)/.test(h) ? 'examens' : /^(bilan|retrouver)/.test(h) ? 'bilan' : 'accueil';
let premier = true, avantH = '';
const route = () => {
  const h = location.hash.slice(1) || 'accueil', r = /^(niveau|poutre|lecon|oral|etude)-(\d+)$/.exec(h), n = r && +r[2];
  clearInterval(tick); clearInterval(ot);
  if (REDIRIGE[h]) return location.replace('#' + REDIRIGE[h]);
  if (h.startsWith('reprise=')) return void deballer(h.slice(8)).then(x => { reprendre(x); repris = `C'est repris : ${resume(S).join(' de travail, ')}.`; }, () => { repris = 'Ce lien est incomplet. Crée-le de nouveau sur l\'autre appareil.'; }).then(() => location.replace('#accueil'));
  if (h === 'quiz') {
    if (!R) try { R = JSON.parse(sessionStorage.getItem('prepa-quiz')); } catch (e) { R = null; }
    if (!R) { location.replace('#accueil'); return; }
    vueQuiz(); if (avantH !== h) scrollTo(0, 0);
  } else {
    if (h.startsWith('b-') && BR[h.slice(2)]) theme(BR[h.slice(2)]);
    else if (r?.[1] === 'niveau' && NIVEAUX[n - 1]) niveau(n);
    else if (r?.[1] === 'poutre' && METH[n - 1]) methode(n - 1);
    else if (r?.[1] === 'lecon' && LECONS[n - 1]) lecon(n - 1);
    else if (r?.[1] === 'oral' && O[n - 1]) oralPage(n - 1);
    else if (r?.[1] === 'etude' && ETUDES[n - 1]) etudePage(n - 1);
    else if (h.startsWith('cours-') && COURS.some(c => c[0] === h.slice(6))) fiche(h.slice(6));
    else (PAGES[h] || accueil)();
    if (!premier) { scrollTo(0, 0); $('vue').focus({ preventScroll: true }); }
  }
  const o = ONGLET(h); document.querySelectorAll('.onglets a').forEach(a => a.getAttribute('href') === '#' + o && h !== 'quiz' ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  document.body.classList.toggle('en-quiz', h === 'quiz'); $('dj').textContent = dJ();
  premier = false; avantH = h;
};
// après une synchronisation : on redessine, sauf au milieu d'un exercice
const rafraichir = () => { const h = location.hash.slice(1); if (h === 'quiz' || /^(niveau-|melange|mail|oral-|etude-|retrouver)/.test(h)) return; const y = scrollY; premier = true; route(); scrollTo(0, y); };

document.addEventListener('click', e => {
  const t = e.target.closest('button,a'); if (!t) return;
  const d = t.dataset;
  if (t.getAttribute('href') === '#') e.preventDefault();
  if (clicQuiz(t) || clicExo(t)) return;
  if (d.t) return serie(d.t);
  if (d.x) return examen(d.x);
  if (d.pas) return lancer(PAS[d.pas]);
  if (d.err) return revoir();
  if (d.fini) { const p = PAS[d.fini], k = p.lu ?? p.or, n = apres(p); if (!S.l[k]) { S.l[k] = 1; noter(p.or ? 'oral' : 'lu', { id: p.id }); } if (n && !n.h) return lancer(n); location.hash = n ? n.h : 'b-' + p.b.id; return; }
  if (d.nonlu) { const p = PAS[d.nonlu]; S.l[p.lu ?? p.or] = 0; delete S.vu[p.id]; save(); return route(); }
  if (d.lu) { S.l[d.lu] = S.l[d.lu] ? 0 : 1; save(); t.textContent = S.l[d.lu] ? 'Marquer comme non lu' : 'Marquer comme lu'; return; }
  if (d.z) return zoom(+d.z, t.closest('.feuille'));
  if (d.cas) { ci = +d.cas; casVue(); if (innerWidth < 800) $('cz').scrollIntoView(); return; }
  if (d.lt) { $('lia').innerHTML = LIAIS(d.lt); $('lch').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === t)); return; }
  if (d.parler) return parler(+d.parler);
  if (d.sauve) return void sauvegarde(d.sauve);
  if (d.copie) { try { reprendre({ ...JSON.parse(secours()[+d.copie].s), z: S.z }); repris = `C'est repris : ${resume(S).join(' de travail, ')}.`; location.hash = 'accueil'; } catch (e) {} return; }
  if (d.remettre) return remettre();
  if (t.hash && t.hash === location.hash && t.hash !== '#quiz') route();
});
document.addEventListener('change', e => { const k = e.target.dataset?.tache; if (k) { S.p[k] = e.target.checked ? 1 : 0; save(); $('jour') ? jour() : planning(); $('t-' + k)?.focus({ preventScroll: true }); } });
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
