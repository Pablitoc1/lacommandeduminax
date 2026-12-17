# 17/12 9h · Claude (designer, dev front) · Éditions en affiches, palmarès par thème, participation en anneaux

Tâche : `docs/taches/T-front-interface-usage.md` (lots 6 et 7).

## Fait
- Éditions passées : une affiche jaune par édition, posée de travers (au lieu d'une liste).
- Palmarès : un thème par écran avec la piste (12 000 px de défilement auparavant) ; les prédictions de l'an dernier ferment le dernier thème. Composant `src/components/palmares/ParTheme.tsx` (reçoit le contenu rendu par le serveur).
- Admin : la participation en têtes dans un anneau qui se remplit, « n / 6 ont fini ».

## Fichiers
`src/app/(site)/historique/page.tsx`, `src/components/palmares/Palmares.tsx`, `ParTheme.tsx`, `src/components/admin/Participation.tsx`, `src/styles/accueil.css`, `palmares.css`, `site.css`, `docs/etat.md`.
