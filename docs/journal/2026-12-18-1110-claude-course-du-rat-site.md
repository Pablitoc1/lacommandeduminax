# La course du rat sur le site

- Qui : Claude (dev-back, dev-front, testeur)
- Branche : `claude/project-thread-e8as10` (PR 47, qui contient aussi les maquettes v1 et v2)

## Fait
- Le PO a choisi « Construire le jeu sur le site » (`docs/decisions/validees/2026-12-18-course-du-rat-sur-le-site.md`).
- Table `score_course` (migration 0017), service, lecture et action avec limite d'envois et contrôle de vraisemblance.
- Moteur de la maquette v2 porté en TypeScript (`src/components/course-du-rat/moteur.ts`), écrans en React, page plein écran `/jeux/course-du-rat`, carte dans Jeux et sur l'accueil.
- Planches des figurines réduites à 80 % et lissées : rat 163 Ko (360 avant), contrôleur 33 Ko.
- Sons branchés sur `jouerEffet` (pas d'événement `minax:son`, nom déjà pris par les réglages du son).
- Tests : unitaires (score possible, cartes), navigateur (sans compte avec pause et record, avec compte et classement vu d'un autre appareil), `accueil.spec.ts` compte la nouvelle carte.

## Fichiers touchés
Voir `docs/taches/T-course-du-rat.md`.

## Pour reprendre
- Changer la vitesse maximale ou les euros par billet : changer aussi `LIMITES_COURSE`.
- En local, les tests unitaires « base réelle » échouent si la base a déjà servi aux tests navigateur : prendre une base neuve.
- Page non ajoutée à `PAGES_PUBLIQUES` : la boucle de dessin continue fausserait la mesure de vitesse ; le test du jeu vérifie lui-même l'absence de défilement.
