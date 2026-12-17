# Tierlist : le jeu de tier lists

*R&D et designer, 17/12/2026, à la demande du PO. Réponses du PO le jour même : `docs/decisions/validees/2026-12-17-tierlist.md` (look validé, nom « Tierlist », signées, création libre, construite après les awards). Brief : `docs/briefs/tierlist.md`.*

Maquette cliquable : `docs/design/tierlists/maquettes.html` (largeur téléphone). Parcours écran par écran : `docs/design/tierlists/parcours.md`.

## L'idée en une phrase
Une ardoise de comptoir où chacun classe, de S à D, la bande d'abord (« Qui survit à une apocalypse zombie »), puis n'importe quoi (sons, animes, jeux, fast-foods), et où le vrai jeu commence après : voir le classement de la bande, le plus gros débat, son jumeau de goûts.

## Comment on joue
1. **On choisit une ardoise** : celle du jour en grand, les autres en dessous (la bande, musique, animes, jeux, food).
2. **Une carte à la fois** : la tête ou la pochette s'affiche en grand, on touche une ligne (S, A, B, C, D) et elle s'y pose. Aucun glisser-déposer obligatoire : c'est le point faible des tier lists sur téléphone. « Passer » si on ne connaît pas.
3. **On ajuste** : à la fin, toucher une carte puis une ligne pour la déplacer.
4. **Mode « à l'aveugle »** : on ne voit pas les cartes suivantes et on ne peut plus rien déplacer. Plus drôle, plus de débats (le classement « à l'aveugle » marche très bien en vidéo courte, par exemple [Blindrank](https://www.indiedb.com/games/blindrank)).

## Comparer entre amis (le cœur du jeu)
- **La bande** : l'ardoise moyenne de tous ceux qui ont joué.
- **Le plus gros débat** : la carte la plus disputée (« S chez Parrain, D chez Ours »).
- **Ton jumeau et ton opposé** : l'ami qui a classé le plus comme toi, et le moins, en pourcentage.
- **L'ardoise d'un ami**, avec vos plus gros écarts.
- **Pour les ardoises de la bande** : qui s'est mis lui-même en S.

## Partager
- **L'image de son ardoise** à envoyer sur Discord, fabriquée par notre serveur comme l'image du palmarès.
- **Le lien** de l'ardoise : l'ami qui l'ouvre la fait à son tour, puis voit la comparaison.

## Avec ou sans compte
- **Sans compte** : jouer à toutes les ardoises publiques et récupérer l'image.
- **Avec un compte** : son ardoise est gardée, comptée dans la bande, comparée ; on peut créer des ardoises.

## Créer une ardoise
Un titre, puis ce qu'on classe : la bande, des musiques (Deezer), des animes (AniList), des jeux (Steam), des livres (Open Library), ses propres photos (déjà possible sur le site) ou de simples mots. Les lignes S à D, ou « Validé, Ça passe, Bof, Jamais ». Rien de nouveau à brancher. Films et séries : sans affiche tant que TMDB n'est pas branché.

## Idées fun pour plus tard
- **L'ardoise du jour** : une nouvelle chaque jour, la bande d'abord ; un rappel discret à l'accueil.
- **Devine l'ardoise de** : classer comme Parrain l'aurait fait, puis voir son score.
- **Le verdict en direct** : sur Discord, l'ardoise moyenne révélée ligne par ligne avec la sonnette, comme la cérémonie.
- **Un an après** : refaire la même ardoise, voir ce qui a bougé.
- **Une phrase pour se défendre** : un mot court sur une carte placée « scandaleusement ».

## Taille
Grosse : une fonctionnalité avec son brief. Ce qui existe déjà et sert : comptes, catalogue d'œuvres, envoi de photos, têtes de la bande, image partageable, diaporama. Aucun nouveau service externe.

## Recommandation
Commencer petit : **l'ardoise du jour sur la bande**, en classement une carte à la fois, avec la comparaison (bande, débat, jumeau) et l'image à partager. Puis ouvrir la création d'ardoises à tous les sujets avec le catalogue. Le mode à l'aveugle et « Devine l'ardoise de » viennent ensuite.

## Questions pour le PO
1. **Nom de la rubrique** : « L'ardoise » (avec l'ardoise de comptoir comme image, voir la maquette) ou simplement « Tier lists » ? *Recommandation : « L'ardoise », et « tier list » en sous-titre.*
2. **Ardoises de la bande, signées ou anonymes ?** Voir qui a mis qui en D fait le sel du jeu, mais peut piquer. *Recommandation : signées, comme le reste du site.*
3. **Se classer soi-même** dans une ardoise de la bande ? *Recommandation : oui, et on le montre (« Gobelin s'est mis en S »).*
4. **Qui crée les ardoises** : tout membre, ou seulement toi au début ? *Recommandation : tout membre ; tu peux retirer une ardoise hors sujet, comme pour les propositions.*
5. **Sans compte** : jouer et récupérer l'image, sans être compté ni comparé. D'accord ? *Recommandation : oui.*
6. **Quand** : après la première mise en production des Jungles (ta règle du 16/12 : finir la V1 d'abord). *Recommandation : on écrit le brief maintenant, on construit après la livraison.*
