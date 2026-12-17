# T-recap-v2 · Récap par thème, structuré, en musique

- Responsable : Claude (designer puis dev-front / dev-back)
- Statut : fait (PR 81 puis récap de la bande) ; en attente du retour du PO en préprod
- Demande (le PO, 17/12) : un récap par thème + le global, un diaporama structuré et beau, de la musique pendant le récap, le palmarès 2025 avec ses affiches et exportable façon Wrapped.
- Maquette : `docs/design/recap/v2/maquette.html` (construite par `construire.py`).

## Fait (PR 81)
1. Story par chapitres (sommaire, un chapitre par thème, une carte par thème, carte de l'année).
2. Musique : un extrait par chapitre (ses sons, puis ceux de la bande), fondu enchaîné, bouton couper.
3. Images des cartes par thème (PNG 1080 × 1920, serveur).

## Fait (récap de la bande)
4. Les gagnants de l'archive 2025 deviennent des œuvres du catalogue à l'import (à chaque déploiement) ; leur affiche est cherchée une fois.
5. `/recap/bande/<édition>` : la story de la bande (l'année, un chapitre et une carte par thème, top, paris, carte globale avec 6 affiches), lancée par « Voir le récap » sur la page de l'édition dans l'historique.

## Retours du PO en préprod (17/12)
6. 2025 : toutes les propositions (mur sans rang), affiches des jeux en grand, titre en gros au milieu des couvertures sans affiche, partout.
