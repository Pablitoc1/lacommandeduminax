---
responsable: claude (dev-front)
statut: fini (v2 : tête seule, PR à venir)
dépend de: —
branche: claude/project-thread-69n1ip
pr: 7
---
# Portraits nets dans la Tierlist

Les portraits des membres étaient flous (têtes de 96 px agrandies jusqu'à quatre fois) et coupés en carré. Le PO veut des images nettes, bien cadrées, la tête pouvant dépasser du rond.

Fichiers : `docs/design/comptoir/figurines/portraits.mjs` (+ une section du LISEZMOI), `public/bande/portraits/`, `src/components/tierlist/` (`portrait.ts`, `Visuel.tsx`, `Choix.tsx`, `Creer.tsx`, `Jeu.tsx`), `src/app/(site)/tierlist/page.tsx`, `src/styles/tierlist*.css`, `src/server/tierlist/image.tsx`.

Hors tâche : l'accueil (son widget Tierlist garde `public/bande/tetes/`), la navigation, les pages Jungles et 2025 (autre fil).

Fini quand : portraits nets à 390 px et sur ordinateur (écran Retina), tête qui dépasse du rond, tests Tierlist et vitesse verts.
