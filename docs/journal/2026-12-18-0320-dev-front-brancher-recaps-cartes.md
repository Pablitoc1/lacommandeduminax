# 18/12 3 h 20 · dev-front · récaps en cartes, chantier E (brancher les pages)

## Fait
- `/recap/<édition>` et `/recap/bande/<édition>` affichent le paquet de cartes (`Paquet` du chantier B, `paquetPerso` / `paquetTous`).
- Écran de fin après « Terminer » (`src/components/jungles/FinNominations.tsx`) : The Jungles en grand, « Tes nominations sont envoyées. » (« Ton vote est enregistré. » pendant le vote), trois cartes en éventail, « Voir mes cartes ». Les cartes viennent de `GET /api/editions/<id>/cartes` (JSON, mon paquet) : les réponses viennent de changer.
- Profil : « Mes récaps » dit « Mon récap » et le nom de l'édition (plus de « 2e édition » en toutes lettres).
- Retiré : l'ancienne story (`Story.tsx`, `chapitres.ts`, `bande.ts`, `contenu.ts`, `musique.ts`, `recap.css`), les images 1080 × 1920 (`src/server/recap/image.tsx`) et leurs routes `recap/image` et `palmares/carte`.
- Cartes à l'écran (fichiers du chantier B) : le lockup The Jungles annonce l'édition par un libellé (plus de texte caché « 2e édition » dans la page) ; un pseudo long s'écrit plus petit dans le pied (même règle sur les images) ; la carte fermée porte `data-fermee`.
- Image du ticket : jamais moins haute qu'une carte.
- Tests (fil testeur prévenu) : groupes « fin des nominations », « paquet de cartes » et « export » de `recap-cartes.spec.ts` activés ; anciens tests de la story remplacés (recap, propositions, navigation, visiteur, édition complète, `editions.test.ts`).

## Changements dans les tests du testeur
- `recap-cartes.spec.ts` : l'export relève aussi l'adresse du téléchargement (un lien `download` ne passe pas par l'évènement « request ») ; la recherche du mot hors `data-secret` ignore les pages quittées que Next.js garde cachées (`checkVisibility`) ; le ticket doit faire au moins la hauteur d'une carte (≥ 1350 au lieu de > 1350, deux réponses seulement dans ce test).
- `cartes-aide.ts` : une carte `data-fermee` (« La suite ») n'a pas de pied, comme dans la maquette.

## Vérifié
Suite navigateur complète (ordinateur, 80 tests), édition complète (5), unitaires (271), types, lint. Captures à 390 px : `/mnt/project-files/captures/recap-cartes-e/`.
