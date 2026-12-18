# Accueil et navigation : Accueil, The Jungles, Jeux

- Date : 18/12/2026
- Décidé par : le PO, sur la maquette (canvas `32e58c10-e967-4b7f-8ffb-1cf76f7993df`, proposition `docs/design/navigation/README.md`)

## Ses mots
- Demande : « la navigation et l'écran d'accueil devient un peu compliquer à gérer est ce quon aurait pas l'accueil avec l'évenement principal les jungles en avant puis un carroussel avec les différents jeux pour les autres écrans les jungles puis un écran jeux avec tous les jeux ».
- Sur la page des Jungles : « j'appelerais ça la page the Jungles je verai plutot une card 2025 et une card 2026 », les récaps étant repensés ailleurs.
- Validation : « parfait j'aime beaucoup ce nouveua layout plus propre et plus simple ».

## Ce qui est décidé
1. Trois onglets pour tout le monde, visiteurs compris : Accueil, The Jungles, Jeux. Plus d'onglet Tierlist ni Admin ; Admin est un bouton dans le profil (admins et organisateurs).
2. Accueil : l'affiche de l'événement (The Jungles 2026, une seule action rouge, la figurine) puis la rangée « Jeux » qui défile sur le côté, et « Tout voir ». Plus de bouton « Revoir 2025 » sur l'affiche.
3. Une carte par jeu, au même format partout (dessin, nom, où on en est). Ce qui attend passe en premier. Pas de bouton rouge dans les cartes.
4. Écran Jeux : un champ « Code d'une partie » puis la grille de toutes les cartes (La file : « Bientôt »).
5. Page The Jungles : une carte par édition. L'édition en cours en grand (même affiche que l'accueil, sans figurine) ; 2025 terminée, avec « Les gagnants » et « Le récap ».

## Ce que ça change
- Les widgets de l'accueil (contrat, La balance, Tierlist) disparaissent. On ne répond plus ni ne vote au contrat depuis l'accueil : la carte le signale (« Un contrat sur toi », « À toi de voter ») et mène à `/contrat`. Briefs `contrat.md` et `la-balance.md` mis à jour.
- `/jungles` n'ouvre plus directement les questions : l'action de l'affiche y mène (`/jungles?q=suite`, `?q=nommes`). Une édition publiée ne redirige plus vers son palmarès.
