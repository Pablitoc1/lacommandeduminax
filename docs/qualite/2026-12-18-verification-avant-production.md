# Vérification complète avant la deuxième mise en production

*Testeur. 18/12/2026, de 11 h à 12 h (heure de Paris). Version vérifiée : `main` avec La course du rat (#47), plus les corrections de la PR 51.*

## Résultat
Tout est vert après corrections. Trois vrais problèmes trouvés et corrigés, aucun bloquant restant.

## Ce qui a été fait
| Vérification | Résultat |
|---|---|
| Lint, types, construction | vert |
| Tests unitaires (298 + 2 nouveaux sur l'import) | vert |
| Tests navigateur, suite principale, ordinateur et téléphone (172) | vert (vitesse et La file rejoués seuls : ils calent quand 3 navigateurs tournent en même temps sur la machine de test) |
| Édition complète, des propositions au palmarès et au récap | vert |
| Safari (iPhone) sur GitHub, lancé à la main sur la branche | vert (rouge sur `main` depuis la PR 48) |
| Captures de chaque page, 390 px et 1280 px, clair et sombre, visiteur et membre ; contrôles automatiques (débordement, images cassées, boutons sans nom, erreurs de la console, réponses 4xx/5xx) | rien d'anormal après corrections |
| La course du rat jouée : téléphone et ordinateur, avec et sans compte | marche ; score gardé au classement ; record sur l'appareil sans compte |
| Mise à jour de la production rejouée sur une copie (contenu 2026 du 17/12 midi, propositions ouvertes, puis contenu actuel) | problème trouvé, corrigé |

## Problèmes trouvés et corrigés (PR 51)
1. **Safari : « Rejoindre » restait grisé** dans La balance, La file et le champ « Code d'une partie » quand le pseudo ou le code était tapé avant la fin du chargement (plus de code à charger depuis le son). Ces champs rattrapent maintenant ce qui a été tapé (`useSaisieRattrapee`), comme « Écrire un contrat ».
2. **Haut du site au téléphone, sans compte** : avec le bouton Son, le nom passait sur trois lignes et Apparence et Son faisaient 38 px de large au lieu de 44. Le nom tient sur deux lignes, chaque bouton fait 44 px (vérifié aussi à 375 px).
3. **Nouveau contenu des Jungles en production** : l'édition 2026 y est ouverte aux propositions. L'import aurait ignoré 15 nouvelles questions, gardé 9 anciennes, laissé un thème vide et coupé « 2027 » en deux. Désormais, aux propositions, l'édition suit le fichier sauf pour une question qui a déjà des réponses (gardée telle quelle), et un thème vide disparaît.
4. **La course du rat** : un compte sans figurine de la bande avait une initiale dans le classement ; il a la figurine de base, comme partout. La course est ajoutée aux tests de vitesse et de confort iPhone (cibles de 44 px, zoom, mouvements réduits).

## Petites remarques, sans correction
- Accueil membre au téléphone avec le contrat : sur un écran de 664 px de haut dans Chromium, 25 px de défilement (Safari tient). Sans gêne.
- Fin de La course du rat : « Prochain : … » reste visible en haut derrière la carte de fin.
