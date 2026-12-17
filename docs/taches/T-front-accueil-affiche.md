---
responsable: claude (designer et dev front)
statut: fait, en PR
dépend de: T-front-finitions-compte (dates des étapes, PR 56)
branche: claude/project-thread-rdyiwl
---
# Nouvelle page d'accueil : l'affiche des awards

Demande du PO (16/12, 23 h 28) : une meilleure page d'arrivée qui invite tout de suite à participer aux awards, et qui permettra plus tard de naviguer entre les événements du site.

Fichiers : `src/app/(site)/page.tsx`, `src/components/accueil/`, `src/styles/accueil.css`, `public/bande/tetes/`, lecture publique `vitrine()` (`src/server/lecture/edition.ts`, simulation comprise).

Fini quand :
- visiteur et membre voient l'affiche The Jungles avec les trois temps (proposer, voter, cérémonie), l'étape en cours, la date prévue et l'action du moment ;
- le bouton rouge reste visible sans défiler à 390 px ;
- « Au comptoir » liste les rubriques (un ticket par événement) ;
- le lien de la cérémonie n'est jamais montré à un visiteur ;
- lint, types, tests unitaires et navigateur passent ; poids de l'accueil sous 340 Ko (exception décidée par le chef de projet).
