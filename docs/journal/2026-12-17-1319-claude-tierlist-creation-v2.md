# Tierlist : création refaite, cartes modifiables, modèle Jungle

Qui : Claude (dev-back, dev-front, testeur). Décision `validees/2026-12-17-tierlist-creation-et-modifier.md`.

## Fait
- `Choix.tsx` (ajouter des cartes) partagé entre `Creer.tsx` et `Modifier.tsx` (feuille par-dessus le jeu).
- Serveur : `service.modifierCartes`, action `modifierTierlist`, colonne `tierlist.cle_edition` (migration 0011). `creer` rend `{ id, cle }` ; la clé est gardée dans le navigateur (`cle.ts`).
- Cartes sans image : titre en gros au milieu (`Visuel.tsx`, taille selon la longueur, unités `cqmin`), aussi dans l'image partagée.
- Styles coupés en 4 feuilles (commune, jeu, création, ajout) ; plafond de styles 20 Ko pour les 2 pages Tierlist (`docs/qualite/budgets.md`).
- Tests : unitaire « change ses cartes », navigateur « modèle Jungle… ».

## À savoir pour reprendre
- Next garde la page quittée dans le document : viser `getByRole("region", { name: "Tierlist" })` plutôt que `.tl-ardoise` après la création.
- Captures : `/mnt/project-files/captures/tierlist/creation-v2/`.
