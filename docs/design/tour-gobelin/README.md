# La tour du Roi gobelin

Jeu idle solo. « Est-ce que tu as une tour ? » : chaque étage de la tour du Roi gobelin est un métier, ses gobelins y fabriquent de l'or, et la tour monte. On recrute, on améliore les outils, on embauche des chefs pour que tout tourne même absent, on repousse les héros, puis on rebâtit une tour neuve, plus forte. Idée n° 4 du lot `docs/idees/2026-12-18-jeux-solo-et-gestion.md`.

Maquette jouable : `maquette/index.html` (servir le dossier, par exemple `python3 -m http.server`), artifact `0e9f1617-48e1-4f5f-8087-1dd276057c1f`. Tout y va beaucoup plus vite que dans le vrai jeu. Avec `?test` dans l'adresse, `window.__tour` sert aux tests.

## Historique
- v1 (18/12, 22 h 45) : salles à poser à gauche et à droite, poids, tour qui penche puis s'écroule. Le PO : « un manque de logique », « le système de salle trop lourde pas ouf ». Il veut un vrai idle : or généré peu à peu, de plus en plus de gobelins, améliorer les gobelins et leurs outils, s'étendre, repartir de zéro avec une production améliorée, et des événements (défendre la tour, maintenance).
- v2 (18/12, 23 h 05) : refaite sur ce modèle. Plus de poids ni de penchant.
- Conception approfondie (18/12, 23 h 17) : le PO trouve la v2 « trop basique » et demande de repenser progression et mécaniques en profondeur, sans retoucher la maquette. Document « La tour du Roi gobelin · conception » (Claude Docs, https://claude.ai/artifact/EZJvR9esvbp7Tn8jb6yoXQ) : gobelins nommés en 3D, monte-charge, expéditions, vagues de héros, arbre du trône, progression par couches sur un mois. Les règles ci-dessous restent celles de la maquette v2.

## La logique, en une phrase
Plus tu montes, plus le métier rapporte ; plus un étage a de gobelins et de bons outils, plus il produit ; un chef le fait tourner sans toi ; une tour neuve te rend tout plus rentable.

## Les métiers (un par étage, du bas vers le haut)
| Étage | Ce que font les gobelins | Or par seconde et par gobelin | 1er gobelin | Construire |
|---|---|---|---|---|
| La décharge | fouillent les ordures | 1 | 6 | (au départ) |
| La fonderie | fondent la ferraille | 6 | 54 | 60 |
| La forge | forgent des épées pour les héros | 36 | 486 | 660 |
| La brasserie | brassent une bière verte | 216 | 4,4 k | 7,3 k |
| Le marché noir | revendent ce qui a été volé | 1,3 k | 39 k | 80 k |
| L'alchimie | changent le plomb en or | 7,8 k | 354 k | 878 k |
| La banque | prêtent avec des intérêts honteux | 47 k | 3,2 M | 9,7 M |
| Le nid du dragon | le dragon couve un tas d'or | 280 k | 29 M | 106 M |

Au-dessus du huitième : des **étages royaux**, sans fin, chacun +25 % pour toute la tour (de plus en plus chers). C'est ce qui fait la hauteur au classement.

## Sur chaque étage, trois achats
- **Recruter** : un gobelin de plus (+12 % de prix à chaque fois), par 1, 10 ou au maximum.
- **Outils** : mains nues, bois, fer, acier, or, diamant, mithril, étoile. Chaque niveau double la production de l'étage.
- **Chef** : sans lui, l'or s'entasse dans la caisse de l'étage (20 s de production) et l'étage s'arrête quand elle est pleine ; on touche l'étage pour ramasser. Avec lui, des porteurs montent l'or tout seuls, même quand on n'est pas là.
- **Paliers d'équipe** : à 10, 25, 50, 100 et 200 gobelins, l'étage produit ×2. La barre verte montre le prochain.

## Les événements (toutes les 35 à 65 s dans la maquette)
- **Assaut d'un héros** : un chevalier escalade la tour. Le toucher 4 fois le fait tomber, avec un butin (30 s de production). S'il arrive en haut, il vole 15 % de l'or.
- **Panne** : un étage s'arrête (fumée, « En panne »). Trois coups pour le réparer.
- **Le marchand** : une charrette au pied de la tour, 25 s. Au choix : une frénésie (tout ×3 pendant 30 s, contre 10 % de l'or) ou 5 gobelins gratuits pour le dernier étage.
- **Visite d'un rival** : un membre passe : « Est-ce que tu as une tour ? ». Si ta tour est plus haute que son record, il paie un tribut ; sinon, il repart en riant. Le lien avec le classement.

## Rebâtir une tour neuve
- Dès qu'elle rapporte au moins une couronne (couronnes = racine cubique de l'or gagné dans cette tour, divisé par un million).
- Tout repart de zéro ; chaque couronne donne +10 % d'or pour toujours.
- Décrets royaux débloqués par le total de couronnes : 1, on repart avec 5 gobelins ; 3, chef de la décharge offert ; 5, un mécano répare les pannes seul ; 10, une tour de garde repousse les héros seule ; 20, recruter coûte 25 % de moins ; 40, le marchand passe deux fois plus souvent.
- Le record de hauteur reste.

## Absence
En revenant (ou avec le bouton de maquette « 8 h plus tard ») : les étages avec un chef ont produit tout le temps, ceux sans chef se sont arrêtés quand leur caisse était pleine. Le résumé le dit.

## Classement
Deux onglets : la plus haute tour jamais atteinte, et les couronnes gagnées depuis le début. À l'écran, un horizon de tours côte à côte ; sur ordinateur, la liste à gauche. Exemple seulement ; « Toi » porte la tête du nain.

## Rythme visé (maquette)
Simulé avec un joueur qui achète au mieux : fonderie vers 30 s, forge 1 min 30, brasserie 2 min 20, marché noir 3 min 20, alchimie 5 min, banque 7 min, nid du dragon 10 min. Une première tour neuve rapporte quelques couronnes vers 6 à 8 minutes. Dans le vrai jeu, tout serait étalé sur des jours.

## Musique et sons
Fanfare de gobelins en ré mineur (kazoo, tuba, oum-pa), faite par le navigateur, sans fichier. Sons : pièces, coups, étage construit, vol, tour neuve.

Réglages en tête du script (`const R`, `METIERS`, `DECRETS`).
