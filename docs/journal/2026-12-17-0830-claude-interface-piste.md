# 17/12 8h30 · Claude (designer, dev front) · Awards jamais vides, piste des thèmes lisible

Tâche : `docs/taches/T-front-interface-usage.md` (lots 1 et 2).

## Fait
- `/jungles` n'affiche plus de page presque vide : visiteur, préparation et cérémonie montrent l'affiche des awards (étape, date, action ou lien de la cérémonie) ; quand le palmarès est tombé, on y va directement (G11 du rapport de simulation).
- Piste des thèmes refaite après le retour du PO (anneaux fins illisibles, coches en taches noires, icônes pâles, points minuscules) : une pastille claire par thème, l'icône toujours noire ; elle se remplit par le bas quand le thème est commencé, devient foncée quand il est fini ; le thème en cours est plus grand, bord épais, avec un point dessous.
- Les points des questions deviennent une barre en segments sur toute la largeur, avec « 2 / 5 » ; chaque segment se touche (44 px de haut).

## Fichiers
`src/app/(site)/jungles/page.tsx`, `src/components/jungles/Questionnaire.tsx`, `src/styles/jungles.css`, `src/styles/site.css`.

## À savoir
Captures avant/après : `/mnt/project-files/captures/interface/`.
