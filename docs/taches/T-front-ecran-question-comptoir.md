---
responsable: claude (designer, dev-front)
statut: fini
dépend de: —
branche: claude/project-thread-557xz5
pr: 22, 25, 26, 29 ; Tierlist : 30
---
# Écran de question des Jungles : la figurine animateur et « ta commande »

Le PO n'aimait pas les deux figurines figées dans les marges. Il a choisi une figurine « animateur » par thème (piste A), puis validé la maquette « le comptoir » v5 le 17/12 (décision `docs/decisions/validees/2026-12-17-ecran-question-comptoir.md`).

Fichiers : `src/components/jungles/Questionnaire.tsx`, `src/components/jungles/Animateur.tsx`, `src/components/jungles/vol.ts`, `src/components/jungles/champs/ChoixCandidats.tsx`, `src/components/jungles/champs/Podium.tsx`, `src/styles/jungles.css`, `public/bande/animateur/`, `next.config.ts` (empreinte des images).

Fini quand : ordinateur = carte à gauche, figurine en entier au-dessus de l'assiette, retour et Suivant juste dessous, colonne qui reste à l'écran ; téléphone = figurine entière à côté du titre, assiette et boutons dans la barre du bas ; avancement centré sous la piste ; numéros sur les tuiles choisies ; vol de l'affiche et cloche, coupés en mouvements réduits ; tests verts ; rendu vérifié à 390, 768, 1280, 1440 et 1920 px.

Suites du 17/12 au soir :
- PR 25 : la barre du bas s'appelle `.ta-commande` (conflit avec les boutons `.commande` du diaporama) ; barre compacte sur les écrans courts.
- PR 26 : la barre de lecture d'un extrait se pose au-dessus de la barre du bas.
- PR 29 : boutons et avancement à la même place d'une question à l'autre (règle du PO de 22h36).
- PR 30 : même principe pour la Tierlist, figurines des côtés retirées (`Spectateurs.tsx` supprimé).
