---
responsable: claude (designer, dev-front, testeur)
statut: fini (en attente du retour du PO sur la préprod)
dépend de: —
branche: claude/project-thread-6qnt9y
pr: 37
---
# Accueil et navigation en trois onglets

Décision : `docs/decisions/validees/2026-12-18-accueil-navigation.md`. Proposition et carte du code : `docs/design/navigation/README.md`.

Fichiers : `src/components/site/LiensNavigation.tsx`, `src/components/site/EnTete.tsx`, `src/components/jeux/`, `src/components/accueil/Affiche.tsx` (widgets supprimés), `src/app/(site)/page.tsx`, `src/app/(site)/jeux/page.tsx`, `src/app/(site)/jungles/page.tsx`, `src/app/(site)/profil/page.tsx`, `src/styles/accueil.css`, `src/styles/sombre.css`, `src/components/ui/Icone.tsx`, tests navigateur (accueil, navigation, contrat, balance, admin, apparence, visiteur, propositions, iphone, édition complète) et `tests/unitaires/cartes-jeux.test.ts`.

Fini quand : 3 onglets, accueil affiche + rangée de cartes, écran Jeux, page The Jungles avec une carte par édition ; tient sans défiler à 390 x 664 et 1280 x 720, clair et sombre ; tests verts.
