# T-recap-cartes · Récaps en cartes

- Responsable : Claude (designer, puis les chantiers A à F)
- Statut : maquette validée par le PO le 18/12 à 1 h 16. A (contrat), B (cartes à l'écran), C (calcul) et F (tests) fusionnés. D (images, ticket, zip, PDF : `src/server/cartes/`, routes `src/app/api/editions/[id]/cartes/`) en PR. E (brancher les pages) ensuite, dans ce fil.
- Demande (le PO, 18/12) : récaps mieux présentés, plus simples à parcourir, cartes faciles à télécharger et partager, une carte globale avec tous les détails, un export simple, une belle DA ; 2025 en vraies cartes et pas en liste.
- Maquette : `docs/design/recap/v3/maquette.html` ; parcours, règles et découpage : `docs/design/recap/v3/parcours.md`.

## Chantiers (après le feu vert)
A contrat des cartes (architecte) → B système de cartes (dev-front), C cartes depuis les données (dev-back), F tests (testeur) en parallèle → D images et export (dev-back) → E brancher les récaps (dev-front). Fichiers de chacun : voir `parcours.md`.

Ne pas toucher : l'accueil, le menu et la page The Jungles (fil « Simplifier l'accueil et la navigation »).
