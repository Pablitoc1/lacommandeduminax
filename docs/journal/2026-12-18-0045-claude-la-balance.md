# 18/12 00 h 45 · Claude · La balance construite

**Fait** : le socle des salons en temps réel (état en mémoire, flux SSE, gestes en POST, jeton par appareil) et le premier jeu, La balance, avec ce que le PO a demandé le 17/12 : 219 cartes classiques, cartes perso, têtes cachées jusqu'à ce que tout le monde ait posé, minuteurs, tout réglable dans le salon avant de lancer. Widget sur l'accueil pour tous.

**Fichiers** : voir `docs/taches/T-la-balance.md`. Migration 0016 (`carte_balance`).

**Vérifié** : 15 tests unitaires du moteur, test navigateur d'une manche à deux (téléphone et ordinateur), partie complète à trois en local sans défilement (390 x 664 et 1440 x 900), accueil sans défilement à 390 x 664 (iPhone 14) et 1280 x 720, membres et visiteurs.

**Pour reprendre** :
- À vérifier en préprod : que Caddy ne retient pas le flux SSE (compression). Le Caddyfile de préprod n'est pas modifié.
- Un déploiement ferme les salons ouverts.
- Mot interdit dans l'appli : « la bande » (le PO, 17/12). Le code garde ses noms internes (`imageBande`, `bl-bande`) qui ne se voient pas.
