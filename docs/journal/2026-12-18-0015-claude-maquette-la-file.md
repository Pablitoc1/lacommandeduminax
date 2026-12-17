# Maquette de La file

Qui : Claude (designer). Branche `claude/project-thread-jg8x0h`.

## Fait
- Règles détaillées, déroulé d'une manche, partie, réglages du salon et premières cartes : `docs/design/la-file/README.md`.
- Maquette cliquable téléphone (7 écrans) et ordinateur (3 écrans), DA « Le comptoir » et têtes des figurines : artifact `f455f68d-3c29-47cc-bb67-3e68d1c74d96`. Le salon lance une vraie partie de 5 manches ; les 5 autres joueurs sont simulés (ils valident, se rangent par échanges avec leurs voisins et se disent bien placés).
- Logique vérifiée hors navigateur : plusieurs parties complètes simulées, de la carte perso jusqu'à l'écran de fin.

## Fichiers
`docs/design/la-file/README.md`, `docs/taches/T-maquette-la-file.md`, ce journal.

## Pour reprendre
- Les sources de la maquette sont dans l'artifact (fichiers `project/*.dc.html`) : `Main.dc.html` porte tout le jeu téléphone, `Ordi.dc.html` la même logique sur ordinateur ; les autres écrans l'importent avec un écran de départ.
- Verdict « Nul » (le PO a préféré « Nul » à « Resquille », 18/12) : les joueurs hors de la plus longue sous-suite croissante de la file (le moins de têtes à déplacer).
- Questions ouvertes pour le PO en bas du README.
