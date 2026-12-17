---
responsable: claude (designer et dev front)
statut: fait, en PR
dépend de: T-front-accueil-affiche (PR 58)
branche: claude/project-thread-rdyiwl
---
# Accueil : la figurine qui parle, l'affiche refaite

Retours du PO (17/12, 10 h 40) : enlever « Salut pseudo », refaire la mise en page et la police du titre de l'affiche, mettre sur un côté une figurine en vrai modèle 3D (pas une vidéo), assez grande, qui lâche une phrase du groupe au hasard. Premières phrases : « Est-ce que t'as une tour ? » (le gobelin, dite à l'oral) et « Habiboo » (le garçon au chat). Police du titre choisie par le PO : « Enseigne » (Bungee).

Fichiers : `src/app/(site)/page.tsx`, `src/components/accueil/` (`Figurine.tsx`, `phrases.json`, `corps.json`), `src/components/site/tetes3d.ts` (cadrage d'un corps entier), `src/styles/accueil.css`, `public/bande/corps/`, `public/polices/bungee.woff2`, `docs/design/comptoir/figurines/cuire-corps.mjs`.
Ajout demandé par le chef : la Tierlist dans le menu et dans « Au comptoir ».

Fini quand :
- plus de « Salut » ; le titre The Jungles en lettres d'enseigne, l'année sur une étiquette ;
- la figurine 3D est sur le côté de l'affiche (accueil seulement), dit sa phrase, un toucher fait parler la suivante ; sans 3D, sa photo ; mouvements réduits, immobile ;
- poids de l'accueil sous 400 Ko, modèle compris (décision du chef, 17/12) ;
- lint, types, tests unitaires et navigateur passent ; rendu vérifié à 390 px et sur ordinateur.
