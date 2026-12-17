# 17/12, 11 h 50 · Claude (testeur) · tests de non-régression de tous les parcours

## Fait
- Nouveaux tests navigateur : `visiteur`, `profil`, `propositions`, `reseau`, `navigation`, `historique`, `admin`, et `edition/edition-complete` (une édition jouée de bout en bout, sur sa propre base). Liste complète : `docs/qualite/tests-automatiques.md`.
- `preparation.setup.ts` : avant la suite principale, éditions importées, administrateur créé, propositions ouvertes. Les tests ne dépendent plus de l'ordre dans lequel ils tournent (avant, `iphone.spec.ts` passait ou non selon qu'un autre test avait ouvert l'édition).
- Vérifications GitHub : suite principale en 3 morceaux parallèles, édition complète dans son propre job, Safari en 3 morceaux (non bloquant), catalogues coupés. La préproduction attend aussi l'édition complète.
- Correction : sur ordinateur, la pastille du thème en cours était plus petite (36 px) que les autres (44 px) : `src/styles/jungles.css`.
- `iphone.spec.ts` compte la zone de toucher agrandie (::before) et la largeur de colonne de la piste (10 thèmes sur 390 px).

## À savoir pour reprendre
- Vérifié : les tests échouent si l'on remet les bugs des PR 68, 70/71 et 72.
- Constats laissés ouverts : changer de mot de passe avec un mauvais mot de passe actuel vide aussi le nouveau ; la piste du palmarès se lit « 0 sur 1 » aux lecteurs d'écran.
- En local, les budgets de poids dépassent de 2 à 9 Ko (`/`, `/historique`, `/profil`) et la vitesse est plus lente que sur GitHub (machine chargée) : à surveiller si GitHub les voit aussi.

## Suite (dépôt rendu public, vérifications relancées)
- Le budget de poids mesurait /historique vide ; avec les éditions importées par la préparation, la page faisait 303 Ko (plafond 300) à cause du préchargement du palmarès de chaque affiche. Préchargement coupé sur ces affiches (`src/app/(site)/historique/page.tsx`) : environ 3 Ko de moins par édition.
