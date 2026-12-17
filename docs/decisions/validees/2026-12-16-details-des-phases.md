---
statut: validée
date: 2026-12-16
obtenue par: claude
validée par le PO: oui (16/12, 16 h 27, heure de Paris)
---
# Détails des phases propositions, nominations et vote

Décision : 8 nommés par catégorie (au lieu de 5). Le reste des recommandations est validé tel quel.

Mots du PO (16/12) : « On a 8 nominés en tout je pense que c'est mieux que 5 pour le reste ok »

1. **Catégories et réponses personnelles** : les « … de l'année », « surcotée », « sous-cotée », « meilleure fin », « déception » et « personnage » sont des catégories ; les découvertes, les « plus revu / plus poncé / plus saoulé » et les prédictions restent personnelles (`db/editions/2026-the-jungles.json`).
2. **Questions simples** (note, mot, choix, moment) : on y répond pendant les propositions, pour que le vote reste rapide.
3. **Propositions** : jusqu'à 3 par personne et par catégorie.
4. **Nommés** : les 8 plus proposés. Égalité à la 8e place : tous les ex æquo sont nommés. Moins de 8 propositions : toutes sont nommées (`src/server/regles/nommes.ts`, `NB_NOMMES`).
5. **Vote** : podium de 3 (3, 2 et 1 points) parmi les nommés.
6. **Proposition hors sujet** : l'administrateur peut retirer une proposition d'une catégorie pendant les propositions et les nominations, avant l'ouverture du vote. Elle disparaît pour tout le monde ; pendant les nominations, les nommés de la catégorie sont recalculés.

Remplace : `validees/2026-12-16-cinq-nommes.md` (5 nommés).
