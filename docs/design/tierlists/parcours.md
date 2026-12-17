# Tierlist · parcours

*Designer, 17/12/2026. Concept et questions : `docs/idees/2026-12-17-tierlists.md`. Maquette : `maquettes.html` (ouvrir dans un navigateur ; `python3 construire.py` la refabrique depuis `maquettes.src.html`).*

## Le choix visuel (validé par le PO le 17/12)
Une **ardoise de comptoir** (fond ardoise sombre, cadre bois, lettres S A B C D à la craie de couleur) posée sur le comptoir gris, comme l'affiche jaune des awards. Les têtes et les pochettes y ressortent. Le rouge reste réservé à l'action.

## 1. Accueil
Un ticket de plus dans « Au comptoir » : « Tierlist · Classe tout, partage », une mini-ardoise avec deux têtes en S, pastille « Nouveau ».

## 2. Les ardoises
- En haut : **l'ardoise du jour** (la bande), les 9 têtes, combien d'amis l'ont faite, bouton rouge « Classer ».
- Puis par rayon : La bande, Musique, Animes, Food, Jeux. Chaque ardoise montre ses six premières cartes, son titre, le nombre d'amis, la source.
- En bas : « Créer une ardoise ».

## 3. Avant de jouer
Titre, auteur, toutes les cartes en aperçu, le mode (« Classique » ou « À l'aveugle »), bouton « Commencer ».

## 4. Classer une carte à la fois
- La carte en grand (tête dans un rond, pochette, ou mot coloré), son nom.
- Les cartes suivantes en petit (masquées à l'aveugle).
- L'ardoise : toucher une ligne pose la carte, qui vole jusqu'à sa place (coupé en mouvements réduits).
- Annuler la dernière (pas à l'aveugle), « Passer » ou « Je connais pas ».

## 5. Ton ardoise
L'ardoise complète. Toucher une carte puis une ligne pour la déplacer (sauf à l'aveugle). Bouton rouge « Voir la bande » ; sans compte : « Créer mon compte pour comparer ». « Image » et « Lien » en second.

## 6. La bande
- Une rangée de personnes : la bande (moyenne), toi, chaque ami (grisé s'il n'a pas joué).
- L'ardoise choisie. Pour un ami, une pastille sur chaque carte où vous n'êtes pas d'accord : la ligne où toi tu l'as mise.
- Sous la moyenne : le plus gros débat, ton jumeau, ton opposé, et pour la bande, qui s'est mis lui-même en S.
- Sous un ami : le pourcentage pareil et vos trois plus gros écarts.

## 7. Partager
Une feuille avec l'image (titre, ardoise, pseudo, adresse du site) : « Enregistrer l'image », « Copier le lien ».

## 8. Créer une ardoise
Titre, ce qu'on classe (la bande, musique, animes, jeux, livres, photos, mots), recherche dans le catalogue, cartes à cocher, lignes « S à D » ou « Validé à Jamais ». Le bouton dit ce qui manque (« Encore 2 cartes », « Ajoute un titre ») puis « Publier 6 cartes ».

## États à prévoir à la construction
Personne n'a encore joué (pas de moyenne : « Sois le premier ») ; un seul joueur (pas de jumeau) ; carte retirée du catalogue ; ardoise retirée par l'admin ; visiteur sur une ardoise de la bande.

## Vérifié
À 390 px dans Chromium : aucune largeur qui dépasse, aucune erreur, toutes les cibles à 44 px ou plus. Captures : `/mnt/project-files/captures/ardoise/`.

## Mise à jour du 17/12 après les réponses du PO
Nom « Tierlist » partout. Créer une tierlist enchaîne sur son propre classement ; seul, l'action principale devient « Partager l'image » et le lien sert à faire venir la bande. Ses tierlists apparaissent dans le rayon « Les tiennes ».
