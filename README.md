# Entraînement

Un site pour s'entraîner à deux tests en ligne : conception mécanique et anglais.

**Le site : https://dig3r.github.io/site-entrainement/**

![L'accueil du site : un arbre dont les feuilles verdissent](docs/accueil.png)

## L'ouvrir

- **Sur un iPhone** : ouvrir l'adresse dans Safari, bouton Partager, puis « Sur l'écran d'accueil ». Le site s'ouvre alors comme une appli, même sans réseau.
- **Sur un ordinateur** : l'adresse suffit. Sans internet, télécharger le dépôt et ouvrir `index.html`.

## Comment c'est rangé

Tout part de l'arbre : une branche par thème, une feuille par étape.

| Couleur | Sens |
| --- | --- |
| Contour | à faire |
| Moitié verte | commencé |
| Vert | acquis |
| Orange | à faire maintenant |

Les examens blancs sont les fruits en haut de l'arbre. Le chiffre est le meilleur score.

## Les fichiers

| Dossier | Contenu |
| --- | --- |
| `js/contenu/arbre.js` | les branches, les étapes, le planning, les paliers |
| `js/contenu/niveaux.js` | les exercices de poutres par niveaux |
| `js/contenu/questions.js` | les questions à choix |
| `js/contenu/plans.js` | les cinq plans techniques |
| `js/contenu/cao.js`, `solides.js` | la CAO : cours, questions, pièces 3D, calculs de masse, et le dessin des pièces |
| `js/contenu/lecons.js`, `cours.js`, `methodes.js`, `poutres.js` | les cours, les fiches, les méthodes, le solveur de poutres |
| `js/temps.js` | le temps de travail, par jour et par branche |
| `js/*.js` | le fonctionnement du site |
| `css/site.css` | l'apparence |
| `sw.js`, `manifest.json`, `icones/` | l'installation sur le téléphone et l'ouverture sans réseau |
| `outils/` | les vérifications et l'assemblage |

## Ajouter un exercice

- **Un niveau de poutres** : une fonction et une ligne dans `NIVEAUX`, à la fin de `js/contenu/niveaux.js`. L'arbre l'ajoute tout seul.
- **Une question à choix** : une ligne dans le thème voulu de `js/contenu/questions.js`. La bonne réponse est la première.
- **Une pièce 3D à reconnaître** : une scène de plus dans `js/contenu/cao.js`, avec le départ, le résultat et le nom de la fonction dans les deux logiciels.
- **Une nouvelle étape** : une ligne dans la bonne branche de `js/contenu/arbre.js`.

## Vérifier avant d'envoyer

```sh
node outils/verifier.cjs            # recalcule les poutres avec le solveur et les masses avec le dessin 3D
python3 outils/parcourir.py         # ouvre toutes les pages et fait toutes les séries
python3 outils/construire.py dist/Prepa_tests_mecanique.html   # tout le site en un seul fichier
```

## À savoir

- La progression est gardée dans le navigateur, elle n'est envoyée nulle part. Pour la reprendre ailleurs : page Bilan, « Copier ma progression ».
- Les questions sont inventées pour l'entraînement, ce ne sont pas celles d'un vrai test.
- Une mise à jour envoyée ici apparaît sur le site en quelques minutes.
- Polices Barlow et Dosis, sous licence SIL Open Font (textes dans `polices/`).
