---
responsable: claude (dev-back, dev-front, testeur)
statut: fini
dépend de: docs/briefs/la-balance.md
branche: claude/project-thread-8punfd
---
# La balance (salons en temps réel et premier jeu)

Fichiers : `src/lib/balance.ts` (règles et types partagés), `src/server/salons/` (moteur en mémoire, service, cartes, jeton d'appareil), `src/app/api/salons/` (créer, gestes, flux SSE), `db/schema/balance.ts`, `db/migrations/0016_balance.sql`, `src/app/(site)/jouer/`, `src/components/balance/`, `src/components/accueil/WidgetBalance.tsx`, `src/styles/balance.css`, `tests/unitaires/back/balance.test.ts`, `tests/navigateur/balance.spec.ts`. Touchés : l'accueil (widget, mise en page téléphone et ordinateur dans `accueil.css`), `/jouer` ajouté aux pages publiques des tests.

Fini quand : les critères de `docs/briefs/la-balance.md` sont couverts, tests verts, rendu vérifié à 390 px et sans défilement pour jouer.

## Comment ça marche
- Un salon vit dans la mémoire du processus Node du site (un seul par site). Le serveur fait foi : minuteurs, points, ordre des balances.
- Les joueurs reçoivent l'état par un flux SSE (`/api/salons/CODE/flux`) et envoient leurs gestes en POST. Chaque joueur ne reçoit que ce qu'il a le droit de voir (la cible : la balance seule, puis tout le monde à la révélation).
- Un appareil = un jeton dans un cookie (30 jours), gardé haché ; un téléphone en veille retrouve sa place.
- Limite connue : une mise à jour du site redémarre l'application et ferme les salons en cours.

## Choix par défaut (le PO peut les changer d'un mot)
- Réglages de départ : 1 tour, 60 s pour l'indice, 30 s pour poser, têtes cachées, les deux paquets.
- Points : 4 dans le mille, 3 tout près, 2 près ; la balance gagne la moyenne arrondie des autres.
- De 2 à 12 joueurs. L'hôte règle, lance, passe et rejoue ; parti plus de 20 s, l'hôte passe au suivant.
- Salon fermé après 15 min sans personne, ou 6 h au plus.
- Les cartes perso des visiteurs restent dans le salon ; celles des membres vont dans « Nos cartes ».
- Accueil au téléphone : sans le contrat, La balance debout à côté de la Tierlist ; avec le contrat, une bande toute touchable sous la Tierlist. Sur ordinateur, en haut à droite (sans contrat) ou debout à côté de la Tierlist (avec).
