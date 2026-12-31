// Temps de travail. Il tourne quand la page est affichée et que tu t'en sers.
// Une pause sans geste compte si tu reviens vite : moins de 3 min sur un cours, moins de 8 min dans un exercice
// (le temps d'un calcul sur papier). Au-delà, seule sa première minute est gardée.
// S.h garde les secondes par jour, par appareil et par thème : { '2026-12-31': { a3f9k2: { cao: 320 } } }.
// L'appareil « avant » est une estimation, tirée du journal, du travail fait avant l'arrivée du compteur.
const APPAREIL = (() => { let a; try { a = localStorage.getItem('prepa-appareil'); } catch (e) {} a ||= 'a' + Math.random().toString(36).slice(2, 7); try { localStorage.setItem('prepa-appareil', a); } catch (e) {} return a; })();

// ---- à quel thème va le temps : un thème du site, un examen, ou « divers » (accueil, listes, bilan)
const DEPLACES = { methodes: 'rdm', niveaux: 'rdm', statique: 'rdm', mouvement: 'calcul' };   // thèmes d'avant le 31 décembre
const themeDe = k => Object.values(PAS).find(p => p.bq === k || p.gen === k || p.lot?.[0] === k)?.b.id || { plan: 'plans', lire: 'lecture', ecoute: 'ecoute' }[k];
const themeExamen = x => EXCOTE.en.includes(x) ? 'ex-en' : 'ex-meca';
const themeIci = () => {
  const h = location.hash.slice(1);
  if (h === 'quiz') return !R ? 'divers' : R.x ? themeExamen(R.x) : (R.pas && PAS[R.pas]?.b.id) || themeDe(R.cle) || themeDe(Q[R.blocs[R.b]?.ids[R.i]]?.k) || 'divers';
  if (h.startsWith('b-') && BR[h.slice(2)]) return h.slice(2);
  return parPage(h)?.b.id || (/^(m-|poutre-|melange)/.test(h) ? 'rdm' : 'divers');
};
const patience = () => { const h = location.hash.slice(1); return /^(quiz|niveau-|melange|mail|oral-|etude-)/.test(h) ? 480 : /^(lecon-|poutre-|cours-|m-|pieges|jour-j|essentiel)/.test(h) ? 180 : 60; };

// ---- le compteur
const Temps = {
  vu: Date.now(), geste: Date.now(), reste: {}, pause: {}, garder: 0, envoi: 0,
  ajouter(k, d) {
    this.reste[k] = (this.reste[k] || 0) + d; const s = Math.floor(this.reste[k]); if (!s) return; this.reste[k] -= s;
    const a = ((S.h[jourDe()] ??= {})[APPAREIL] ??= {}); a[k] = (a[k] || 0) + s;
    if ((this.garder += s) >= 15) { this.garder = 0; ranger(); }
    if ((this.envoi += s) >= 60) { this.envoi = 0; Sync.demander(); }
  },
  battre() {
    const n = Date.now(), d = (n - this.vu) / 1e3, p = (n - this.geste) / 1e3; this.vu = n;
    if (document.hidden || d <= 0 || d > 20) return;                         // page cachée ou appareil endormi
    const k = themeIci();
    if (p <= 60) this.ajouter(k, d); else if (p <= patience()) this.pause[k] = (this.pause[k] || 0) + d; else this.pause = {};
    direTemps();
  },
  bouger() {
    const n = Date.now();
    if (n - this.geste > 6e4) { this.battre(); if ((n - this.geste) / 1e3 <= patience()) for (const [k, s] of Object.entries(this.pause)) this.ajouter(k, s); }
    this.pause = {}; this.geste = n;
  },
  revenir() { this.vu = this.geste = Date.now(); this.pause = {}; },
  partir() { this.pause = {}; ranger(); if (Sync.pret) Sync.envoyer(); }
};
['pointerdown', 'keydown', 'wheel', 'touchmove', 'scroll', 'input'].forEach(e => addEventListener(e, () => Temps.bouger(), { passive: true, capture: true }));
document.addEventListener('visibilitychange', () => document.hidden ? Temps.partir() : Temps.revenir());
addEventListener('pagehide', () => Temps.partir());
setInterval(() => Temps.battre(), 5e3);

// ---- avant le compteur : on reconstitue les séances avec les heures du journal
const estimer = () => {
  if (Object.keys(S.h).length || !S.j.length) return;
  const th = e => e.k === 'examen' ? themeExamen(e.id) : /exo|niveau/.test(e.k) ? 'rdm' : PAS[e.pas || e.id]?.b.id || themeDe(e.id) || 'divers';
  const seul = e => e.k === 'exo' ? e.s || 120 : e.k === 'serie' ? e.n * 30 : e.k === 'examen' ? e.n * 45 : (PAS[e.id]?.mn || 2) * 40;
  let fin = 0;
  for (const e of S.j) { const g = (e.t - fin) / 1e3, k = th(e), a = ((S.h[jourDe(new Date(e.t))] ??= {}).avant ??= {}); a[k] = (a[k] || 0) + Math.round(g < 1200 ? g : seul(e)); fin = e.t; }
  ranger();
};
estimer();

// ---- affichage
const hm = s => { const m = Math.round(s / 60), h = m / 60 | 0; return h ? `${h}\u00a0h${m % 60 ? '\u00a0' + pad(m % 60) : ''}` : `${m}\u00a0min`; };
// secondes de travail ; f(jour, theme) choisit lesquelles
const secondes = (f = () => 1) => { let t = 0; for (const [d, ap] of Object.entries(S.h)) for (const th of Object.values(ap)) for (const [k, s] of Object.entries(th)) if (f(d, DEPLACES[k] || k)) t += s; return t; };
const tempsJour = d => secondes(x => x === d), tempsBranche = b => secondes((_, k) => k === b);
// le temps qui n'appartient à aucun thème
const horsBranches = () => { const l = [[secondes((_, k) => k.startsWith('ex-')), 'en examen blanc'], [secondes((_, k) => k === 'divers'), 'sur l\'accueil, les listes et le bilan'], [secondes((_, k) => k === 'remis'), 'remis à la main']].filter(x => x[0] >= 60).map(([s, t]) => `${hm(s)} ${t}`); return l.length ? `<p class="mut sm hors">Et aussi ${l.join(', ')}.</p>` : ''; };
const coteDe = k => k.startsWith('ex-') ? k.slice(3) : BR[k]?.cote;
const bandeTemps = () => { const a = tempsJour(jourDe()), t = secondes(); return `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 8.500V13l3 2M9.500 2.500h5"/></svg><span><b>${hm(a)}</b> aujourd'hui</span><span><b>${hm(t)}</b> en tout</span><small>${enregistre ? `Enregistré à ${new Date(enregistre).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}` : 'Ce navigateur n\'enregistre rien : ouvre le site hors navigation privée'}</small>`; };
const direTemps = () => { const z = $('tps'); if (!z) return; const t = bandeTemps(); if (z.dataset.t !== t) { z.dataset.t = t; z.innerHTML = t; } };
const bilanTemps = () => {
  const t = secondes(), a = tempsJour(jourDe()), js = [];
  const deb = [...Object.keys(S.h), JOURS[0].d, jourDe()].sort()[0]; for (let d = new Date(deb + 'T12:00'); jourDe(d) <= jourDe(); d.setDate(d.getDate() + 1)) js.push(jourDe(d));
  const l = js.slice(-7), max = Math.max(...l.map(tempsJour), 1800), m = secondes((_, k) => coteDe(k) === 'meca'), e = secondes((_, k) => coteDe(k) === 'en');
  return `<h2>Temps de travail</h2><p class="tt-t"><b>${hm(t)}</b> en tout, dont ${hm(a)} aujourd'hui.${m + e >= 60 ? ` Mécanique : ${hm(m)}. Anglais : ${hm(e)}.` : ''}</p>
${t < 60 ? '' : `<div class="hj">${l.map(d => { const s = tempsJour(d); return `<div${d === jourDe() ? ' class="ici"' : ''}><b>${s ? hm(s) : ''}</b><i style="--h:${s ? Math.max(3, Math.round(s / max * 100)) : 0}"></i><span>${new Date(d + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric' }).replace('.', '')}</span></div>`; }).join('')}</div>`}
<p class="mut sm">Le compteur s'arrête quand tu quittes la page ou que tu ne touches plus à rien.${Object.values(S.h).some(x => x.avant) ? ' Pour ce que tu avais fait avant son arrivée, le temps est estimé avec les heures de ton journal.' : ''}</p>`;
};
