// Le plan du site : douze thèmes. Un thème est une branche de l'arbre, et une étape en est une feuille.
// Chaque thème est rangé pareil : le cours, les exercices, puis l'essentiel à relire (part : cours, exos, ess).
// Une étape mène à une page (h) ou lance des questions. Ce qui dit qu'elle est acquise :
//   lu  : page marquée comme lue        niv : niveau de poutres, 3 réussites
//   bq  : banque de questions, 80 %     lot : morceau de banque [banque, début, fin], 80 %
//   gen : exercices au hasard, 8 justes sur les 10 derniers
//   pl  : plan, 8 questions sur 10      tx : texte anglais      au : enregistrements anglais
//   or  : à faire à voix haute ou par écrit, puis à cocher
// r et ch : étapes montrées sur une seule ligne, r est le nom de la ligne et ch celui du bouton.
// plus : ce qui n'est pas au programme. C'est replié en bas du thème et ne compte pas dans l'arbre.
{
const lec = (i, t, mn) => ({ id: 'l' + i, part: 'cours', t, ty: 'Cours', mn, h: 'lecon-' + i, lu: i - 1 });
const fic = k => ({ id: 'f-' + k, part: 'ess', t: 'L\'essentiel sur une page', ty: 'Fiche', mn: 5, h: 'cours-' + k, lu: 'f-' + k });
const ser = (k, t) => ({ id: 's-' + k, part: 'exos', t, ty: '10 questions', mn: 8, bq: k });
const has = (k, t, ty, mn) => ({ id: 's-' + k, part: 'exos', t, ty, mn, gen: k });
const lot = (id, t, b, d, f, mn, x) => ({ id, part: 'exos', t, ty: `${f - d} questions`, mn, lot: [b, d, f], ...x });
const mul = (k, d, f) => lot('mu-' + k, 'Plusieurs bonnes réponses', 'multi', d, f, f > 9 && d > 9 ? 3 : 4);
const niv = NIVEAUX.map((n, i) => ({ id: 'n' + (i + 1), part: 'exos', t: `Poutres, niveau ${i + 1}`, ty: n.t, mn: n.mn, h: 'niveau-' + (i + 1), niv: i + 1, r: 'Poutres, pas à pas', ch: i + 1 }));
const met = (i, ch) => ({ id: 'm' + i, t: ch, ty: 'Méthode', mn: 5, h: 'poutre-' + i, lu: 'p' + (i - 1), r: 'Méthodes de calcul', ch });

window.BRANCHES = [
  // ---- mécanique, du plus utile au moins utile pour un test de conception
  { id: 'cao', cote: 'meca', c: 'CAO', t: 'CAO', d: 'SolidWorks et CATIA : fonctions, assemblages, fichiers.', pas: [
    lec(19, 'Esquisses et fonctions', 12), lec(20, 'Assemblages, plans et fichiers', 12),
    has('fonc', 'Quelle fonction ?', '10 pièces 3D à reconnaître', 5), lot('cao1', 'Questions sur les fonctions', 'cao', 0, 18, 8), lot('cao2', 'Questions sur les assemblages', 'cao', 18, 36, 8), mul('cao', 0, 8), has('masse', 'Masse, volume et tôle', '10 calculs', 12), fic('cao')] },
  { id: 'plans', cote: 'meca', c: 'Plans', t: 'Lire un plan', d: 'Les vues, les symboles et cinq plans cotés.', pas: [
    lec(6, 'La méthode, sur un vrai plan', 15), has('vues', 'Vues et perspectives', '10 pièces à retrouver', 8), ser('sym', 'Symboles'),
    ...[['Arbre de sortie', 'Arbre'], ['Support de palier', 'Support'], ['Flasque porte-roulement', 'Flasque'], ['Galet tendeur', 'Galet'], ['Chape mécano-soudée', 'Chape']].map(([t, ch], i) => ({ id: 'pl' + i, part: 'exos', t: `Plan : ${t[0].toLowerCase() + t.slice(1)}`, ty: '10 questions', mn: 12, pl: i, r: 'Plans à lire', ch })), fic('plans')] },
  { id: 'cotation', cote: 'meca', c: 'Cotation', t: 'Cotation et tolérances', d: 'Ajustements, tolérances géométriques, états de surface.', pas: [
    lec(7, 'Ajustements et chaînes de cotes', 15), lec(8, 'Tolérances géométriques et rugosité', 15), ser('dessin', 'Questions de cotation'), mul('cot', 8, 14), fic('dessin')] },
  { id: 'rdm', cote: 'meca', c: 'RDM', t: 'RDM et poutres', d: 'Contrainte, flexion, torsion, coefficient de sécurité.', pas: [
    lec(1, 'Statique et liaisons', 15), lec(2, 'Traction et cisaillement', 12), lec(3, 'Flexion des poutres', 18), lec(4, 'Torsion et efforts combinés', 15), lec(5, 'Flambement, pression et entailles', 12),
    ...niv.slice(0, 6), ser('rdm', 'Questions de RDM'), has('calculs', 'Calculs au hasard', '10 calculs', 12), fic('rdm')],
    plus: [...niv.slice(6).map(p => ({ ...p, r: 'Poutres, niveaux difficiles' })), met(1, 'Levier'), met(2, 'Coupure'), met(3, 'Aires de T'), met(4, 'Cas types'), met(5, 'Superposition'), met(6, 'I et W'), met(7, 'À l\'envers'),
      has('diag', 'Diagrammes de moment', '10 schémas', 6), has('poutres', 'Calculs rapides de poutres', '10 calculs', 8), has('mental', 'Calcul mental', '10 calculs', 5), ser('stat', 'Questions de statique'), ser('meth', 'Questions sur les méthodes'),
      { id: 'rapide', t: 'Calculer vite', ty: 'Raccourcis', mn: 8, h: 'm-rapide', lu: 'm-rapide' }, { id: 'torseurs', t: 'Torseurs et main droite', ty: 'Méthode', mn: 12, h: 'm-torseurs', lu: 'm-torseurs' }, { id: 'carte', t: 'La carte de la mécanique', ty: 'Tous les domaines', mn: 6, h: 'm-carte', lu: 'm-carte' }],
    liens: [['m-cas', 'Formulaire des poutres'], ['m-formules', 'Formules expliquées'], ['m-poutres', 'Les 20 méthodes'], ['melange', 'Niveau surprise']] },
  { id: 'materiaux', cote: 'meca', c: 'Matériaux', t: 'Matériaux et fatigue', d: 'Choisir une nuance, lire sa désignation, prévoir sa durée de vie.', pas: [
    lec(9, 'Choisir et désigner un matériau', 15), lec(10, 'Fatigue', 15), ser('mat', 'Questions sur les matériaux'), mul('mat', 19, 24), fic('mat')] },
  { id: 'machines', cote: 'meca', c: 'Machines', t: 'Éléments de machines', d: 'Leviers, engrenages, roulements, vis, clavettes.', pas: [
    lec(11, 'Guidages, roulements et étanchéité', 15), lec(12, 'Vis, clavettes et soudures', 15), lec(13, 'Transmission de puissance', 18), has('sens', 'Mécanique en images', '10 dessins à comprendre', 5), ser('elem', 'Questions sur les machines'), mul('elem', 24, 29), fic('elem')] },
  { id: 'fabrication', cote: 'meca', c: 'Fabrication', t: 'Fabrication et projet', d: 'Dessiner une pièce qu\'on sait fabriquer.', pas: [
    lec(14, 'Procédés et règles de tracé', 15), lec(15, 'Cahier des charges et projet', 10), ser('fab', 'Questions de fabrication'), mul('fab', 14, 19),
    ...['Moteur', 'Allègement', 'Jeu'].map((ch, i) => ({ id: 'et' + (i + 1), part: 'exos', t: ETUDES[i].t, ty: 'Étude de cas', mn: 15, h: 'etude-' + (i + 1), or: 'et' + (i + 1), r: 'Études de cas', ch })), fic('fab')] },
  { id: 'calcul', cote: 'meca', c: 'Calcul', t: 'Éléments finis, mouvement et fluides', d: 'Ce que fait un logiciel de calcul, les vitesses, les vérins.', pas: [
    lec(16, 'Éléments finis, vibrations et logique', 15), lec(17, 'Mouvement et énergie', 12), lec(18, 'Fluides, vérins et hydraulique', 10), ser('calc', 'Questions d\'éléments finis'), ser('dyn', 'Questions de mouvement et de fluides'), fic('calc')] },
  // ---- anglais
  { id: 'grammaire', cote: 'en', c: 'Grammaire', t: 'Grammaire et vocabulaire', d: 'Des séries courtes, à faire tous les jours.', pas: [
    { id: 'pieges', part: 'cours', t: 'Les neuf pièges à connaître', ty: 'Cours', mn: 5, h: 'pieges', lu: 'pieges' },
    ...[0, 1, 2].map(i => lot('gr' + (i + 1), 'Grammaire, série ' + (i + 1), 'gram', i * 12, i * 12 + 12, 6, { r: 'Grammaire', ch: 'Série ' + (i + 1) })), ...[0, 1].map(i => lot('vo' + (i + 1), 'Vocabulaire, série ' + (i + 1), 'voc', i * 9, i * 9 + 9, 4, { r: 'Vocabulaire', ch: 'Série ' + (i + 1) }))] },
  { id: 'lecture', cote: 'en', c: 'Lecture', t: 'Lecture', d: 'Un texte court, cinq questions. Lis les questions d\'abord.', pas: BANK.lire.textes.map((x, i) => ({ id: 'tx' + i, part: 'exos', t: x[0], ty: '5 questions', mn: 6, tx: i })) },
  { id: 'ecoute', cote: 'en', c: 'Écoute', t: 'Écoute', d: 'Des messages et des dialogues de bureau. Mets un casque.', pas: [0, 1, 2, 3].map(i => ({ id: 'au' + i, part: 'exos', t: `Enregistrements ${2 * i + 1} et ${2 * i + 2}`, ty: '4 questions', mn: 4, au: [2 * i, 2 * i + 1] })) },
  { id: 'oral', cote: 'en', c: 'Oral et mail', t: 'Oral et mail', d: 'Parle à voix haute avec le chronomètre, puis compare avec l\'exemple.', pas: [
    ...['Te présenter en une minute', 'Raconter un problème technique', 'Gérer un désaccord', 'Expliquer la fatigue simplement'].map((t, i) => ({ id: 'or' + i, part: 'exos', t, ty: 'Oral', mn: i === 1 ? 5 : 4, h: 'oral-' + (i + 1), or: 'o' + i })), { id: 'mail', part: 'exos', t: 'Écrire un mail au fournisseur', ty: '80 à 120 mots', mn: 12, h: 'mail', or: 'mail' }] }
];

// la phrase sous le nom de chaque ligne groupée
window.LIGNES = { 'Études de cas': 'Un problème ouvert, puis une réponse type', 'Plans à lire': '10 questions par plan, 12 min', 'Poutres, pas à pas': 'Trois réussites valident un niveau', 'Poutres, niveaux difficiles': 'Trois réussites valident un niveau', 'Méthodes de calcul': 'Un schéma, les étapes, un exemple', Grammaire: '12 questions par série, 6 min', Vocabulaire: '9 mots par série, 4 min' };

// Planning. p : étapes à acquérir ; ex : examen à passer ; h : page à relire. Sans p ni ex, la tâche se coche à la main.
window.JOURS = [
  { d: '2026-12-31', j: 'Jeudi 31 décembre', du: 'environ 2 h', l: [
    { k: '0-0', t: 'Demander à la recruteuse les thèmes du test et le logiciel de CAO' },
    { k: 'n28', t: 'CAO : les fonctions', p: ['l19', 's-fonc', 'cao1'] },
    { k: 'n29', t: 'CAO : les assemblages', p: ['l20', 'cao2'] },
    { k: 'n3', t: 'Lire un plan : la méthode et l\'arbre de sortie', p: ['l6', 'pl0'] },
    { k: 'n4', t: 'Anglais : pièges de grammaire et série 1', p: ['pieges', 'gr1'] }] },
  { d: '2027-01-01', j: 'Vendredi 1er janvier', du: 'environ 3 h', l: [
    { k: 'n30', t: 'Cotation : les deux cours et les questions', p: ['l7', 'l8', 's-dessin', 'mu-cot'] },
    { k: 'n6', t: 'Plans : support, flasque et symboles', p: ['pl1', 'pl2', 's-sym'] },
    { k: 'n31', t: 'CAO : plusieurs réponses, masse et tôle', p: ['mu-cao', 's-masse'] },
    { k: 'n35', t: 'Une étude de cas : fixer un moteur', p: ['et1'] },
    { k: 'n8', t: 'Anglais : écoute et vocabulaire', p: ['au0', 'au1', 'vo1', 'vo2'] }] },
  { d: '2027-01-02', j: 'Samedi 2 janvier', du: 'environ 3 h', l: [
    { k: 'n32', t: 'Matériaux : l\'essentiel et les questions', p: ['f-mat', 's-mat', 'mu-mat'] },
    { k: 'n16', t: 'Machines : les images, l\'essentiel, les questions', p: ['s-sens', 'f-elem', 's-elem', 'mu-elem'] },
    { k: 'n33', t: 'Fabrication : l\'essentiel et les questions', p: ['f-fab', 's-fab', 'mu-fab'] },
    { k: 'n34', t: 'RDM : l\'essentiel et les questions', p: ['f-rdm', 's-rdm'] },
    { k: 'n17', t: 'Plans : galet, chape et vues', p: ['pl3', 'pl4', 's-vues'] },
    { k: 'n18', t: 'Anglais : te présenter, écrire le mail, lire un texte', p: ['or0', 'mail', 'tx0'] }] },
  { d: '2027-01-03', j: 'Dimanche 3 janvier', du: 'environ 2 h 30', l: [
    { k: 'n19', t: 'Examen blanc : CAO, plans et cotation', ex: 'cao' },
    { k: 'n20', t: 'Examen blanc : conception mécanique', ex: 'meca' },
    { k: 'n21', t: 'Examen blanc : anglais', ex: 'en' },
    { k: 'n23', t: 'Revoir mes erreurs', h: 'bilan' }] },
  { d: '2027-01-04', j: 'Lundi 4 janvier', du: 'jour des tests', l: [
    { k: 'n24', t: 'Relire l\'essentiel, tout sur une page', h: 'essentiel' },
    { k: 'n25', t: 'Relire les conseils du jour J', h: 'jour-j' },
    { k: 'n26', t: 'Test de conception mécanique, le matin' },
    { k: 'n27', t: 'Test d\'anglais, l\'après-midi ou mardi 5' }] }
];
window.TEST = '2027-01-04';

// Ce qui change à chaque mise à jour, le plus récent en premier.
window.NOUVEAUTES = [
  ['31 décembre 2026, 16 h 30', ['Sauvegarde corrigée : un ancien onglet du site ne peut plus effacer le travail d\'un autre', 'Une copie de secours toutes les dix minutes, et une page pour retrouver ta progression', 'Un lien pour passer sur un autre appareil ou un autre navigateur', 'L\'heure du dernier enregistrement sur l\'accueil'] ],
  ['31 décembre 2026', ['Site simplifié : quatre onglets, huit thèmes de mécanique rangés pareil, l\'essentiel en haut de chaque cours', 'Mécanique en images : leviers, poulies, engrenages, vérins, à résoudre en quelques secondes', 'Questions à plusieurs bonnes réponses, notées comme sur Maki', 'Trois études de cas avec une réponse type', 'Examen blanc de CAO, plans et cotation', 'Temps de travail : aujourd\'hui et en tout sur l\'accueil, par jour et par thème dans le bilan', 'CAO : deux cours, 36 questions, et les noms SolidWorks et CATIA côte à côte', 'Pièces 3D à reconnaître : quelle fonction a créé cette forme ?', 'Calculs de masse, de volume et de tôle dépliée']],
  ['30 décembre 2026', ['Onze niveaux d\'exercices de poutres, corrigés étape par étape', 'L\'arbre : tout le site rangé par branches, avec ce qui est acquis', 'Planning qui se coche tout seul, journal de tes exercices', 'Icône sur l\'écran d\'accueil du téléphone, et ouverture sans réseau']],
  ['29 décembre 2026', ['Vingt méthodes de poutres, torseurs, carte de la mécanique, formulaire', 'Dix-huit cours, cinq plans à lire, examens blancs, anglais']]
];
}
