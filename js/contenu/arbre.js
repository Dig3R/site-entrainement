// L'arbre du site : des branches, et sur chaque branche des étapes dans l'ordre où les faire.
// Une étape mène à une page (h) ou lance des questions. Ce qui dit qu'elle est acquise :
//   lu  : page marquée comme lue        niv : niveau de poutres, 3 réussites
//   bq  : banque de questions, 80 %     lot : morceau de banque [banque, début, fin], 80 %
//   gen : exercices au hasard, 8 justes sur les 10 derniers
//   pl  : plan, 8 questions sur 10      tx : texte anglais      au : enregistrements anglais
//   or  : à faire à voix haute ou par écrit, puis à cocher
// Ajouter un exercice au site : une ligne ici, et son contenu dans le fichier qui correspond.
{
const lec = (i, t, mn) => ({ id: 'l' + i, t, ty: 'Cours', mn, h: 'lecon-' + i, lu: i - 1 });
const met = (i, t, mn = 5) => ({ id: 'm' + i, t, ty: 'Méthode', mn, h: 'poutre-' + i, lu: 'p' + (i - 1) });
const fic = (k, t) => ({ id: 'f-' + k, t, ty: 'Fiche express', mn: 5, h: 'cours-' + k, lu: 'f-' + k });
const serie = (k, t) => ({ id: 's-' + k, t, ty: 'Série de 10 questions', mn: 8, bq: k });

window.BRANCHES = [
  // ---- mécanique
  { id: 'methodes', cote: 'meca', c: 'Poutres, méthodes', t: 'Méthodes de poutres', d: 'Les gestes à connaître pour calculer vite. Sept méthodes suffisent presque toujours.', pas: [
    { ...met(1, 'Réactions par le levier'), g: 'Comprendre' }, met(2, 'La coupure'), met(3, 'Les aires de T'), met(4, 'Les cas types'), met(5, 'La superposition'), met(6, 'La section : I et W'), met(7, 'Dimensionner à l\'envers'),
    { id: 'rapide', g: 'Aller vite', t: 'Calculer vite', ty: 'Raccourcis et ordres de grandeur', mn: 8, h: 'm-rapide', lu: 'm-rapide' },
    { id: 's-diag', t: 'Diagrammes de moment', ty: '10 schémas à reconnaître', mn: 6, gen: 'diag' }, { id: 's-poutres', t: 'Calculs rapides de poutres', ty: '10 calculs à choix', mn: 8, gen: 'poutres' }, { id: 's-mental', t: 'Calcul mental', ty: '10 calculs sans calculatrice', mn: 5, gen: 'mental' }, serie('meth', 'Questions sur les méthodes')] },
  { id: 'niveaux', cote: 'meca', c: 'Poutres, niveaux', t: 'Poutres par niveaux', d: 'Tu poses ton calcul étape par étape, et chaque étape est corrigée. Trois réussites valident un niveau.', pas: NIVEAUX.map((n, i) => ({ id: 'n' + (i + 1), t: `Niveau ${i + 1}, ${n.t[0].toLowerCase() + n.t.slice(1)}`, ty: n.s, mn: n.mn, h: 'niveau-' + (i + 1), niv: i + 1, ...(i === 0 ? { g: 'Les bases' } : i === 4 ? { g: 'Ça se complique' } : i === 8 ? { g: 'Comme au bureau d\'études' } : {}) })) },
  { id: 'rdm', cote: 'meca', c: 'RDM', t: 'Résistance des matériaux', d: 'Traction, flexion, torsion, flambement : quelle formule pour quel effort.', pas: [
    { ...lec(2, 'Traction, cisaillement et élasticité', 12), g: 'Comprendre' }, lec(3, 'Flexion des poutres', 18), lec(4, 'Torsion et sollicitations composées', 15), lec(5, 'Flambement, pression et entailles', 12),
    { ...serie('rdm', 'Questions de RDM'), g: 'S\'exercer' }, { id: 's-calculs', t: 'Calculs de mécanique', ty: '10 calculs au hasard', mn: 12, gen: 'calculs' }, { ...fic('rdm', 'L\'essentiel de la RDM'), g: 'Relire la veille' }] },
  { id: 'plans', cote: 'meca', c: 'Lecture de plans', t: 'Lecture de plans', d: 'Cinq vrais plans cotés, les symboles et les vues en perspective.', pas: [
    { ...lec(6, 'Lire un plan, visite guidée', 15), g: 'Comprendre' }, { id: 's-sym', t: 'Symboles et conventions', ty: 'Série de 10 symboles', mn: 8, bq: 'sym' },
    ...['Arbre de sortie', 'Support de palier', 'Flasque porte-roulement', 'Galet tendeur', 'Chape mécano-soudée'].map((t, i) => ({ id: 'pl' + i, t, ty: 'Plan à lire, 10 questions', mn: 12, pl: i, ...(i ? {} : { g: 'S\'exercer' }) })),
    { id: 's-vues', t: 'Vues et perspectives', ty: '10 pièces au hasard', mn: 8, gen: 'vues' }] },
  { id: 'cotation', cote: 'meca', c: 'Cotation', t: 'Cotation et tolérances', d: 'Ajustements, chaînes de cotes, tolérances géométriques, états de surface.', pas: [
    { ...lec(7, 'Ajustements et chaînes de cotes', 15), g: 'Comprendre' }, lec(8, 'Tolérances géométriques et rugosité', 15), { ...serie('dessin', 'Questions de dessin technique'), g: 'S\'exercer' }, { ...fic('dessin', 'L\'essentiel du dessin et des tolérances'), g: 'Relire la veille' }] },
  { id: 'cao', cote: 'meca', c: 'CAO', t: 'CAO : SolidWorks et CATIA', d: 'Choisir la bonne fonction, monter les pièces, sortir les plans. Les deux logiciels sont toujours côte à côte.', pas: [
    { ...lec(19, 'Esquisses et fonctions', 12), g: 'Comprendre' }, lec(20, 'Assemblages, plans et fichiers', 12),
    { id: 's-fonc', g: 'S\'exercer', t: 'Quelle fonction ?', ty: '10 pièces 3D à reconnaître', mn: 5, gen: 'fonc' }, { id: 'cao1', t: 'Questions, esquisses et fonctions', ty: '18 questions', mn: 8, lot: ['cao', 0, 18] }, { id: 'cao2', t: 'Questions, assemblages et fichiers', ty: '18 questions', mn: 8, lot: ['cao', 18, 36] },
    { id: 's-masse', t: 'Masse, volume et tôle', ty: '10 calculs au hasard', mn: 12, gen: 'masse' }, { ...fic('cao', 'SolidWorks et CATIA côte à côte'), g: 'Relire la veille' }] },
  { id: 'materiaux', cote: 'meca', c: 'Matériaux', t: 'Matériaux et fatigue', d: 'Choisir une nuance, lire sa désignation, prévoir sa durée de vie.', pas: [
    { ...lec(9, 'Choisir et désigner un matériau', 15), g: 'Comprendre' }, lec(10, 'Fatigue', 15), { ...serie('mat', 'Questions sur les matériaux'), g: 'S\'exercer' }, { ...fic('mat', 'L\'essentiel des matériaux'), g: 'Relire la veille' }] },
  { id: 'machines', cote: 'meca', c: 'Machines', t: 'Éléments de machines', d: 'Roulements, vis, clavettes, engrenages : choisir et dimensionner.', pas: [
    { ...lec(11, 'Guidages, roulements et étanchéité', 15), g: 'Comprendre' }, lec(12, 'Assemblages : vis, clavettes, soudures', 15), lec(13, 'Transmission de puissance', 18), { ...serie('elem', 'Questions sur les machines'), g: 'S\'exercer' }, { ...fic('elem', 'L\'essentiel des éléments de machines'), g: 'Relire la veille' }] },
  { id: 'fabrication', cote: 'meca', c: 'Fabrication', t: 'Fabrication et projet', d: 'Dessiner une pièce qu\'on sait fabriquer, du besoin au dossier.', pas: [
    { ...lec(14, 'Procédés et règles de tracé', 15), g: 'Comprendre' }, lec(15, 'Cahier des charges et projet', 10), { ...serie('fab', 'Questions de fabrication'), g: 'S\'exercer' }, { ...fic('fab', 'L\'essentiel de la fabrication'), g: 'Relire la veille' }] },
  { id: 'statique', cote: 'meca', c: 'Statique', t: 'Statique et torseurs', d: 'Isoler une pièce, faire le bilan des actions, trouver ce qui manque.', pas: [
    { id: 'carte', g: 'Comprendre', t: 'La carte de la mécanique', ty: 'Tous les domaines en un arbre', mn: 6, h: 'm-carte', lu: 'm-carte' }, { id: 'torseurs', t: 'Torseurs et main droite', ty: 'Méthode', mn: 12, h: 'm-torseurs', lu: 'm-torseurs' }, lec(1, 'Statique et liaisons', 15), { ...serie('stat', 'Questions de statique'), g: 'S\'exercer' }] },
  { id: 'calcul', cote: 'meca', c: 'Éléments finis', t: 'Éléments finis et logique', d: 'Ce que fait un logiciel de calcul, et quand il ne faut pas le croire.', pas: [
    { ...lec(16, 'Éléments finis, vibrations et logique', 15), g: 'Comprendre' }, { ...serie('calc', 'Questions d\'éléments finis et de logique'), g: 'S\'exercer' }, { ...fic('calc', 'L\'essentiel des éléments finis'), g: 'Relire la veille' }] },
  { id: 'mouvement', cote: 'meca', c: 'Mouvement', t: 'Mouvement et fluides', d: 'Vitesses, énergie, vérins et hydraulique.', pas: [
    { ...lec(17, 'Cinématique, dynamique et énergie', 12), g: 'Comprendre' }, lec(18, 'Fluides, vérins et hydraulique', 10), { ...serie('dyn', 'Questions sur le mouvement et les fluides'), g: 'S\'exercer' }] },
  // ---- anglais
  { id: 'grammaire', cote: 'en', c: 'Grammaire', t: 'Grammaire et vocabulaire', d: 'La plus grosse part du test. Des séries courtes, tous les jours.', pas: [
    { id: 'pieges', g: 'Comprendre', t: 'Les pièges à connaître', ty: 'Fiche', mn: 5, h: 'pieges', lu: 'pieges' }, ...[0, 1, 2].map(i => ({ id: 'gr' + (i + 1), t: 'Grammaire, série ' + (i + 1), ty: '12 questions', mn: 6, lot: ['gram', i * 12, i * 12 + 12], ...(i ? {} : { g: 'S\'exercer' }) })), ...[0, 1].map(i => ({ id: 'vo' + (i + 1), t: 'Vocabulaire, série ' + (i + 1), ty: '9 mots du métier', mn: 4, lot: ['voc', i * 9, i * 9 + 9] }))] },
  { id: 'lecture', cote: 'en', c: 'Lecture', t: 'Lecture en anglais', d: 'Un texte court, cinq questions. Lis les questions d\'abord.', pas: BANK.lire.textes.map((x, i) => ({ id: 'tx' + i, t: x[0], ty: 'Texte et 5 questions', mn: 6, tx: i })) },
  { id: 'ecoute', cote: 'en', c: 'Écoute', t: 'Écoute en anglais', d: 'Des messages et des dialogues de bureau. Mets un casque.', pas: [0, 1, 2, 3].map(i => ({ id: 'au' + i, t: `Enregistrements ${2 * i + 1} et ${2 * i + 2}`, ty: '4 questions', mn: 4, au: [2 * i, 2 * i + 1] })) },
  { id: 'oral', cote: 'en', c: 'Oral et écrit', t: 'Parler et écrire', d: 'Parle à voix haute avec le chronomètre, puis compare avec l\'exemple.', pas: [
    ...['Te présenter en une minute', 'Raconter un problème technique', 'Gérer un désaccord', 'Expliquer la fatigue simplement'].map((t, i) => ({ id: 'or' + i, t, ty: 'Oral', mn: i === 1 ? 5 : 4, h: 'oral-' + (i + 1), or: 'o' + i, ...(i ? {} : { g: 'Parler' }) })), { id: 'mail', g: 'Écrire', t: 'Rédiger un mail au fournisseur', ty: '80 à 120 mots', mn: 12, h: 'mail', or: 'mail' }] }
];

// Planning. p : étapes à acquérir ; se : séries à finir ; ex : examen à passer ; le : nombre de cours lus. Le reste se coche à la main.
// base : 1 pour ce qui doit être fait avant de passer à la suite. L'accueil le propose en premier, même les jours d'après.
window.JOURS = [
  { d: '2026-12-30', c: 'Mer 30', j: 'Mercredi 30 décembre', du: 'environ 3 h', l: [
    { k: '0-0', t: 'Demander à la recruteuse la date limite, les thèmes et le logiciel de CAO' },
    { k: 'n1', base: 1, t: 'Poutres, niveaux 1 à 3', p: ['n1', 'n2', 'n3'] },
    { k: 'n2', t: 'Trois méthodes : levier, coupure, cas types', p: ['m1', 'm2', 'm4'] },
    { k: 'n3', t: 'Fiche dessin, puis le plan de l\'arbre de sortie', p: ['f-dessin', 'pl0'] },
    { k: 'n4', t: 'Pièges de grammaire et première série', p: ['pieges', 'gr1'] },
    { k: '0-1', base: 1, t: 'Le diagnostic (29 min)', ex: 'diag' }] },
  { d: '2026-12-31', c: 'Jeu 31', j: 'Jeudi 31 décembre', du: 'environ 3 h', l: [
    { k: 'n5', base: 1, t: 'Poutres, niveaux 4 et 5', p: ['n4', 'n5'] },
    { k: 'n28', base: 1, t: 'CAO : le cours sur les fonctions, puis dix pièces 3D', p: ['l19', 's-fonc'] },
    { k: '0-2', t: 'Le premier cours conseillé par le diagnostic', le: 1 },
    { k: 'n6', t: 'Plans du support et du flasque', p: ['pl1', 'pl2'] },
    { k: 'n8', t: 'Écoute, les quatre premiers enregistrements', p: ['au0', 'au1'] }] },
  { d: '2027-01-01', c: 'Ven 1', j: 'Vendredi 1er janvier', du: 'environ 3 h', l: [
    { k: 'n9', t: 'Poutres, niveau 6', p: ['n6'] },
    { k: 'n29', t: 'CAO : assemblages et fichiers, puis les 36 questions', p: ['l20', 'cao1', 'cao2'] },
    { k: 'n10', t: 'Calculer vite, puis un sprint', p: ['rapide'], ex: 'sprint' },
    { k: 'n7', t: 'Trois séries : dessin, symboles, masses', se: { dessin: 1, sym: 1, masse: 1 } },
    { k: 'n11', t: 'Vocabulaire, les deux séries', p: ['vo1', 'vo2'] },
    { k: 'n12', t: 'Lecture, deux textes', p: ['tx0', 'tx1'] },
    { k: 'n13', t: 'Revoir mes erreurs', h: 'bilan' }] },
  { d: '2027-01-02', c: 'Sam 2', j: 'Samedi 2 janvier', du: 'environ 4 h', l: [
    { k: 'n14', t: 'Poutres, niveaux 7 à 9', p: ['n7', 'n8', 'n9'] },
    { k: 'n15', t: 'Deux autres cours conseillés', le: 3 },
    { k: 'n16', t: 'Une série sur les machines et une sur la fabrication', se: { elem: 1, fab: 1 } },
    { k: 'n17', t: 'Plans du galet et de la chape', p: ['pl3', 'pl4'] },
    { k: 'n18', t: 'Te présenter à l\'oral et écrire le mail', p: ['or0', 'mail'] }] },
  { d: '2027-01-03', c: 'Dim 3', j: 'Dimanche 3 janvier', du: 'environ 3 h', l: [
    { k: 'n19', t: 'Examen blanc de lecture de plans', ex: 'plans' },
    { k: 'n20', t: 'Examen blanc de conception mécanique', ex: 'meca' },
    { k: 'n21', t: 'Examen blanc d\'anglais', ex: 'en' },
    { k: 'n22', t: 'Un problème complet (niveau 10)', p: ['n10'] },
    { k: 'n23', t: 'Revoir mes erreurs', h: 'bilan' }] },
  { d: '2027-01-04', c: 'Lun 4', j: 'Lundi 4 janvier', du: 'jour des tests', l: [
    { k: 'n24', t: 'Relire les sept fiches express (25 min)', h: 'cours' },
    { k: 'n25', t: 'Relire les conseils du jour J', h: 'jour-j' },
    { k: 'n26', t: 'Test de conception mécanique, le matin' },
    { k: 'n27', t: 'Test d\'anglais, l\'après-midi ou mardi 5' }] }
];
window.TEST = '2027-01-04';

// Paliers : la finition de la pièce, du brut de fonderie au poli miroir. part : portion de l'arbre acquise. Ra en µm.
window.PALIERS = [
  { n: 'Brut de fonderie', ra: '25', p: 0 }, { n: 'Ébauche', ra: '12,5', p: .08 }, { n: 'Demi-finition', ra: '3,2', p: .22 },
  { n: 'Finition', ra: '1,6', p: .4 }, { n: 'Rectification', ra: '0,4', p: .6 }, { n: 'Poli miroir', ra: '0,1', p: .8 }
];

// Ce qui change à chaque mise à jour, le plus récent en premier.
window.NOUVEAUTES = [
  ['31 décembre 2026', ['Temps de travail : aujourd\'hui et en tout sur l\'accueil, par jour et par branche dans le bilan', 'Nouvelle branche CAO : deux cours, 36 questions, et les noms SolidWorks et CATIA côte à côte', 'Pièces 3D à reconnaître : quelle fonction a créé cette forme ?', 'Calculs de masse, de volume et de tôle dépliée', 'De la CAO dans le diagnostic et dans l\'examen de conception mécanique', '« À faire maintenant » reprend d\'abord les bases pas encore faites']],
  ['30 décembre 2026', ['Onze niveaux d\'exercices de poutres, corrigés étape par étape', 'L\'arbre : tout le site rangé par branches, avec ce qui est acquis', 'Planning qui se coche tout seul, journal de tes exercices', 'Icône sur l\'écran d\'accueil du téléphone, et ouverture sans réseau']],
  ['29 décembre 2026', ['Vingt méthodes de poutres, torseurs, carte de la mécanique, formulaire', 'Dix-huit cours, cinq plans à lire, examens blancs, anglais']]
];
}
