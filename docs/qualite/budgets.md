# Budgets de poids et de vitesse

*Tenu par le testeur. Vérifiés à chaque pull request par `tests/navigateur/budgets.spec.ts` (Chromium) et `tests/navigateur/iphone.spec.ts` (iPhone en WebKit et ordinateur).*

## Comment on mesure
Première visite, rien en cache, écran de téléphone de 390 px. On compte ce qui passe sur le réseau (compressé) jusqu'à ce que la page soit calme. Pour la vitesse, on simule un téléphone moyen : processeur 4 fois plus lent, 4G lente (1,6 Mb/s, 150 ms d'aller-retour).

## Poids par page (Ko transférés)
| | Plafond (bloque une PR) | Objectif | Mesuré le 16/12, sans le logo |
|---|---|---|---|
| Total | **300** | 250 | 190 à 214 |
| JavaScript | 190 | 150 | 149 à 159 |
| CSS | 16 | 16 | 8 |
| Polices | 40 | 40 | 26 |
| Images au premier affichage (hors contenu des amis) | 60 | 60 | 0 |

**Exception, l'accueil : 400 Ko au total** (décision du chef de projet, 16/12/2026 à 340 Ko, relevée à 400 Ko le 17/12/2026). Le PO veut sur l'accueil une figurine de la bande en vrai modèle 3D, net : le modèle d'un membre pèse 65 à 80 Ko (`public/bande/corps/`) et ne se charge qu'une fois la page affichée, sans retarder le premier écran. Il est compté, comme le logo ; les autres plafonds de l'accueil ne changent pas. **Pages connectées : 310 Ko** (17/12/2026, en attendant que la règle soit réévaluée : le PO juge le plafond de 300 Ko peu pertinent) : elles pesaient déjà 298 à 300 Ko ; le code de la figurine, préchargé avec l'accueil, en ajoute 3. **Exception à 340 Ko pour `/jungles`** (17/12/2026) : sans questions à remplir (visiteur, préparation, cérémonie), la page montre l'affiche des awards, sans la figurine (330 Ko mesurés). **Même exception pour `/tierlist` et `/tierlist/creer`** (17/12/2026) : les têtes de la bande sont le contenu du jeu (20 à 25 Ko d'images, têtes de 96 px chargées en différé) ; 320 à 330 Ko mesurés. **Styles de la Tierlist : 20 Ko au lieu de 16** (17/12/2026) : le jeu, la création et l'ajout de cartes ont chacun leur petite feuille, chargée seulement par l'écran qui s'en sert (et par la page qui y mène, que Next prépare à l'avance) ; 17 à 18 Ko mesurés.

Le plafond de 300 Ko est la règle de la tâche (moins de 300 Ko au premier écran). Avec le logo qui tourne (retiré de `main` le 16/12, PR 36), les pages pesaient 334 à 356 Ko : il doit revenir allégé (moins de 60 Ko d'images au premier affichage), voir `2026-12-16-iphone-et-poids.md`.

## Vitesse (téléphone moyen simulé)
| | Plafond | Mesuré le 16/12 |
|---|---|---|
| Plus grand élément affiché (LCP) | 2,5 s | 0,7 s |
| Décalages de mise en page (CLS) | 0,1 | 0 |
| Temps de blocage (TBT) | 300 ms | 60 à 80 ms |

## Confort sur iPhone (vérifié sur chaque page publique et connectée)
- Boutons, liens et champs d'au moins 44 × 44 px.
- Texte des champs d'au moins 16 px (sinon Safari zoome toute la page à la saisie).
- Zoom permis.
- Au téléphone, le menu du bas touche le bas de l'écran et ne cache jamais la fin de la page.
- Aucun défilement de côté, aucun emoji.
- Mouvements réduits : rien ne tourne en boucle.

## Contrastes des réglages (`docs/design/comptoir/`)
Texte principal 14:1, texte doux 5,6:1 sur le fond (4,9:1 sur `--creux`), blanc sur le rouge d'action 5,6:1 : tout passe. Limite : `--trait` (icônes, bordures) fait 3,1:1 sur le fond mais 2,7:1 sur `--creux` ; à ne pas employer sur `--creux` pour une icône qui porte du sens.

## Lancer les mesures
`CHEMIN_CHROMIUM=/opt/pw-browsers/chromium npm run e2e -- --project=ordinateur tests/navigateur/budgets.spec.ts` : chaque page imprime son poids, ses plus gros fichiers et sa vitesse.
