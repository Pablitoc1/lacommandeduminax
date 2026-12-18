# La file construite (18/12, 10h20)

Le PO : « en attendant construisons la file ». Fait à partir de la maquette et de ses choix (coopératif, réponses en affiches, réglages de salon).

## Fait
- Moteur en mémoire à côté de celui de La balance (`src/server/salons/file/`), mêmes principes (SSE, jeton d'appareil, hôte, ménage).
- Codes de salon communs (`src/server/salons/codes.ts`) : le champ « Code d'une partie » de Jeux et `/jouer/CODE` mènent au bon jeu.
- Écrans : entrée, salon, réglages, nouvelle carte, écrire, ranger, appel, fin ; téléphone et ordinateur (patron du comptoir).
- 100 cartes en 4 paquets (Entre nous, Bouffe, Culture, Absurde), cartes perso du salon.
- Tests : 17 unitaires (règles, secret des tickets et des réponses, minuteurs, nuls, patience, fin, arrivées et départs), 2 navigateur (partie complète à deux, code depuis Jeux). Suite complète verte en local (290 unitaires, 84 navigateur ordinateur). 12 joueurs vérifiés à 390 × 740 sans défilement, mode sombre vérifié.

## Fichiers
Voir `docs/taches/T-la-file.md`.

## Pour reprendre
- Un déploiement ferme les salons en cours (comme La balance).
- Les cartes perso ne sont pas gardées en base : à ajouter si le PO le demande (migration).
- Captures : `/mnt/project-files/captures/la-file/`.
