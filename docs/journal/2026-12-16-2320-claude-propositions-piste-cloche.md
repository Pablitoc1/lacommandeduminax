# 16/12 23h20 · Claude (designer, dev-front) · propositions : piste des thèmes et cloche

## Retours du PO (16/12, 23 h 06)
« La navigation ne se fait pas sur une page à part : on sélectionne le logo [l'icône du thème], on voit l'évolution de chaque thème, toute la navigation reste visuelle. » Et la cloche ne recouvrait pas tout ce qu'il y a sur l'assiette.

## Fait
- Plus de page des thèmes : `/jungles` ouvre la première question pas encore faite (tout fait : le récap). La piste d'icônes en haut de chaque question sert à naviguer ; chaque icône a un anneau qui se remplit avec l'avancement du thème, et une coche quand il est fini. Le bouton « grille » est retiré. « Terminer » mène au récap.
- Cloche : toute la rangée de choix rapetisse vers le centre de l'assiette quand la cloche tombe, au lieu de chaque affiche sur place (la 3e dépassait). Vérifié couvert à 360, 390 et 1280 px, avec 1 et 3 choix, en carré et en affiche.
- Places carrées pour la musique (elles restaient en format affiche).

## Fichiers
`src/components/jungles/Questionnaire.tsx`, `src/styles/jungles.css`. Captures : `/mnt/project-files/captures/propositions-v2/apercu-v2.jpg`, vidéo `parcours-v2.mp4`.
