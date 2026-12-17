# Le comptoir, design system de La Commande du Minax

Base du site général, choisie par le PO le 16/12/2026. Ouvrir `systeme.html` pour voir les composants et `ecrans.html` pour trois écrans d'exemple.

## L'idée
Un comptoir clair et presque vide. Ce que la bande partage est posé dessus. Une sonnette rouge sert à partager : le logo, lui, est une tête de la bande qui tourne et passe de l'un à l'autre.

## Les règles
1. **Le rouge sert à agir.** Un seul bouton rouge par écran, plus la sonnette. Une erreur n'est jamais rouge : elle prend `--alerte`, une icône et une phrase.
2. **Le contenu apporte la couleur.** Les pochettes et les photos sont les seules grandes surfaces colorées.
3. **Un seul grand titre par écran.** Le reste tient en 24, 17, 16 et 14.
4. **Pas de boîte autour des œuvres.** L'image, le titre, l'auteur, la personne. C'est l'espace qui sépare.
5. **44 px au minimum** pour tout ce qui se touche.
6. **Sans figurine, un nom garde son initiale.** Les figurines 3D arriveront plus tard, une seule grande par écran.

## Brancher sur les écrans
| Fichier | Rôle |
|---|---|
| `tokens.css` | Les réglages : couleurs, lettres, espacements, formes, ombres, mouvements |
| `tailwind.css` | Les mêmes réglages en classes Tailwind 4 (`bg-fond`, `text-texte-doux`, `rounded-bouton`…) |
| `composants.css` | Les composants en CSS simple, à reprendre tels quels ou à traduire en composants React |
| `polices/` | Geologica 400 et 600, 13 Ko chacune, licence OFL |
| `images/` | La sonnette et les figurines. Les `exemple-*` ne servent qu'à la présentation |

Dans le site : copier `tokens.css`, `tailwind.css` et `composants.css` dans `src/styles/`, les polices dans `public/polices/` (et adapter les deux `url()`), puis :

```css
@import "tailwindcss";
@import "../styles/tokens.css";
@import "../styles/tailwind.css";
@import "../styles/composants.css" layer(components);
```

`presentation.css` et `presentation.js` ne servent qu'aux pages d'ici.

| Besoin de l'écran | Composant |
|---|---|
| Connexion, inscription | `.champ`, `.bouton`, `.bouton.texte` |
| Choisir dans une liste d'œuvres | `.grille`, `button.oeuvre` avec `aria-pressed` et `.coche` |
| Avancer question par question | `.avance`, un seul `.bouton` en bas |
| Passer une question | `.bouton.texte` |
| Enregistrement automatique | `.message` avec `role="status"` |
| Réglages et administration | `.lignes`, `.ligne`, `.bascule` |
| Ajouter une photo ou une vidéo | `.depot` |
| Aide courte, au toucher aussi | `.bulle` |
| Confirmer, ajouter | `dialog.feuille` |
| Rien à montrer, en attente | `.vide`, `.attente` |

## Les sections
Une section comme les awards garde les lettres, les espacements et les composants. Elle peut changer `--fond`, `--surface`, `--creux`, `--texte`, `--texte-doux`, `--trait`, `--action` et `--sur-action` sur son propre conteneur. Sa direction artistique reste à faire.

## Le mode sombre
Chacun choisit Clair, Sombre ou Automatique (par défaut : suit le réglage de l'appareil), dans son profil ou, sans compte, par la lune en haut du site. Le choix reste sur l'appareil.
- Les couleurs sombres sont dans `tokens.css`, sous `:root[data-theme=sombre]` : même rôle pour chaque réglage, lumière baissée. Le rouge sert toujours à agir.
- Le jaune des awards a sa version de nuit : `--jaune`, `--jaune-surface`, `--jaune-creux`, `--jaune-texte`, `--jaune-texte-doux`, `--jaune-trait`. Une section jaune les reprend au lieu d'écrire les couleurs.
- Une couleur écrite en dur dans un écran a son ajustement sombre dans `src/styles/sombre.css`.
- Restent toujours clairs : la cérémonie (spectacle partagé à l'écran), les stories du récap et les images à partager.

## Les figurines
Chaque personnage est un fichier dans `figurines/`, et `bande.json` en donne la liste. Une seule commande crée un nouveau personnage et calcule ses images, avec notre petit moteur : aucun service externe, aucun logiciel 3D. Mode d'emploi : `figurines/LISEZMOI.md`. Toute la bande : `bande.html`.

## Contrôles du 16/12/2026
116 contrôles passés dans Chromium et dans le moteur de Safari, de 360 à 1920 px : largeur, images, cibles de 44 px, contraste des textes d'au moins 4,5, feuille de partage au clavier, aucune ressource externe.
