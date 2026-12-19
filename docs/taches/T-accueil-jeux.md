---
responsable: claude (designer, dev-front)
statut: en cours
dépend de: décision du 19/12 (docs/decisions/validees/2026-12-19-accueil-des-jeux.md)
branche: claude/project-thread-jmrv97
---
# L'accueil des jeux qui donne envie

Appliquer le modèle de `docs/design/accueil-jeux/` aux 8 jeux.

## Étapes
- [ ] Communs : bouton « ? » et feuille « Comment jouer », geste de la première partie, légende de la démo.
- [ ] La course du rat : démo en pilote automatique, panneaux « Ce qui t'attend » et « Commandes » retirés, classement en une ligne, gestes à la première course.
- [ ] La lucarne : démo en pilote automatique, aide clavier fixe retirée du match, commandes dans « ? » et Pause.
- [ ] La file, La balance, Le nain et les 5 questions, Dernier étage : une manche jouée en démo, code replié, « ? ».
- [ ] Le contrat, Tierlist : « ? » et démo courte.

## Fini quand
Chaque jeu a son accueil vérifié à 390 px et à l'ordinateur ; plus aucune commande affichée en permanence ; lint, tests unitaires et navigateur passent.
