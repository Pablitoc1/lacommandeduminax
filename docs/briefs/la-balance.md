# Brief · La balance (jeu en temps réel)

- **Statut** : validé par le PO le 17/12 (`docs/decisions/validees/2026-12-17-la-balance.md`)
- **Concept et maquette** : `docs/idees/2026-12-17-jeux-temps-reel.md`, artifact `87c268c9-d606-4f3c-908a-2c962aa533af`

## L'idée en une phrase
Jouer ensemble à distance, chacun sur son téléphone ou son ordinateur : une carte a deux bouts, la balance voit seule où penche la cible et balance un indice, les autres posent leur tête sur le cadran.

## Pour qui
Tout le monde, avec ou sans compte (pseudo et figurine). Un membre connecté joue avec sa figurine et son nom.

## Parcours
1. **Accueil** : la carte « La balance » dans la rangée des jeux mène à `/jouer` (« Créer un salon », ou le code). L'écran Jeux a aussi un champ « Code d'une partie » pour rejoindre (le plus souvent, on arrive par le lien). Depuis le 18/12 : `docs/decisions/validees/2026-12-18-accueil-navigation.md`.
2. **Salon** : code de 4 lettres, lien à copier, têtes des présents (grisées si déconnecté). Le créateur règle et lance ; les autres voient les réglages.
3. **Réglages** : nombre de tours (chacun est la balance 1, 2 ou 3 fois), temps pour l'indice, temps pour poser, têtes cachées ou visibles pendant qu'on pose, paquets de cartes (classiques, nos cartes). Tout le monde peut ajouter des cartes perso, jouées en premier ; celles des membres connectés sont gardées pour les prochaines parties (« Nos cartes »).
4. **Indice** : la balance voit la cible et donne un mot, un membre ou une œuvre du catalogue.
5. **Poser** : les autres glissent leur tête et posent. Par défaut, les têtes des autres sont cachées jusqu'à ce que tout le monde ait posé ; on voit seulement qui a posé.
6. **Révélation** : la cible apparaît quand tout le monde a posé ou quand le temps est fini. 4, 3 ou 2 points selon la distance, la balance gagne la moyenne des autres.
7. **Fin** : podium, rejouer dans le même salon.

## Doit y être
- Plus de 150 cartes de départ, aucun prénom réel.
- Cartes perso des membres enregistrées en base, limitées contre les abus (30 par heure et par appareil). Une carte ajoutée dans le salon se retire par son auteur, l'hôte ou l'admin (elle quitte aussi la base).
- Minuteurs tenus par le serveur.
- Reconnexion : un téléphone qui se met en veille retrouve sa place.
- Jamais de défilement pour jouer, à 390 px comme sur ordinateur ; boutons et indicateurs aux mêmes endroits.
- Aucun service externe : tout passe par notre serveur (flux SSE).

## Plus tard
Historique des parties, autres jeux sur le même socle (À qui ce son ?, Le pire take en direct, La file, Le mercato).
