# 16/12, 23 h 50 · Claude (designer et dev front) · nouvelle page d'accueil

## Fait
- Accueil refait autour d'une affiche jaune The Jungles : la bande sous la cloche (animée à l'arrivée), les trois temps, la date de l'étape, une action rouge selon l'étape. Même affiche pour les visiteurs, avec « Créer mon compte ».
- « Au comptoir » : tickets des rubriques, prêts pour les prochains événements.
- Lecture publique `vitrine()` : nom, année, étape et dates de l'édition en cours, sans compte, même en préparation (corrige G3) ; le lien de la cérémonie est retiré pour les visiteurs (test d'accès ajouté).
- `CarteEdition` supprimée (remplacée par `src/components/accueil/Affiche.tsx`). `annonceEdition()` n'est plus utilisée par l'accueil.
- Budget : l'accueil a droit à 340 Ko (décision du chef de projet), noté dans `docs/qualite/budgets.md` et le test.

## Fichiers
`src/app/(site)/page.tsx`, `src/components/accueil/`, `src/styles/accueil.css`, `src/app/globals.css`, `public/bande/tetes/`, `src/server/lecture/edition.ts`, `src/server/simulation/moteur.ts`, `tests/navigateur/accueil.spec.ts`, `tests/navigateur/budgets.spec.ts`, `tests/unitaires/acces/qui-voit-quoi.test.ts`, `docs/qualite/budgets.md`, `docs/design/accueil/parcours.md`.

## Pour reprendre
- Les têtes viennent de `docs/design/comptoir/images/tete-*.webp`, réduites à 96 px (qualité 62). Un nouveau membre de la bande : ajouter sa tête dans `public/bande/tetes/` (l'ordre suit `src/components/site/bande.json`).
- En local, rejouer les tests navigateur sur une base neuve : une base déjà remplie ouvre une édition et fait échouer /jungles (poids et cibles des icônes de thèmes), comme en dehors de cette PR.
