# 18/12, 1 h 35 · designer puis architecte · Récaps en cartes

Fait : proposition pour refaire les récaps (mon année et 2025) en paquet de cartes, maquette cliquable téléphone et ordinateur, avec la vraie archive 2025. Trois tours de retours du PO, puis maquette validée (1 h 16). Chantier A (contrat) fait dans la même PR.

Fichiers : `docs/design/recap/v3/` (maquette, source, construire.py, parcours.md), `docs/decisions/validees/2026-12-18-recaps-en-cartes-retours.md`, `docs/taches/T-recap-cartes.md`, `docs/architecture/recap-cartes.md`, `src/lib/types.ts` (section « Récaps en cartes »), `src/lib/cartes/exemple.ts`.

Pour reprendre : B (dev-front) et F (testeur) partent sur `paquetExemple()` ; C (`paquetPerso`, `paquetTous` dans `src/lib/cartes/`), puis D (images et export), puis E une fois B fusionné. Reconstruire la maquette : `python3 docs/design/recap/v3/construire.py`.
