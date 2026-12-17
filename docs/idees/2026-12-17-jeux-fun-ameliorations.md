# Lot du 17/12 au soir · nouveaux jeux, site plus vivant, améliorations

**Réponse du PO le 17/12** : « Le contrat » est gardé et s'étend à la vraie vie (`2026-12-17-contrat-et-vraie-vie.md`) ; les onze autres idées sont écartées. Ne pas les reproposer.

*R&D, à la demande du PO (17/12, 20 h). Trois familles, quatre idées chacune : plus que les 7 habituelles, parce que le PO en a demandé trois sortes. Rien ne se construit sans son choix. Aucune idée ne demande de service externe. Aucune ne reprend une idée déjà proposée dans `docs/idees/` (premier lot écarté, lot « idées neuves », Tierlist).*

Maquette des trois idées recommandées : `docs/idees/maquettes/2026-12-17-top-3.html`.

Les figurines sont nommées par leur rôle : gobelin, chat, nain, parrain, randonneur, coureur, gorille, ours, durag.

## Famille 1 · Nouveaux jeux

### 1. Le contrat (inattendue)
- **Ce que voient les amis** : le parrain remet à chacun, en secret, un contrat sur un autre membre : lui faire faire une chose précise sur le site, sans qu'il s'en doute (« Fais classer le gorille en S par l'ours dans une tierlist »). Le site voit tout seul quand c'est fait : la cible reçoit un tampon « Contrat rempli » sur sa figurine pour la semaine, et découvre qui l'a eue.
- **Ce qui est neuf** : un jeu qui se joue à travers les autres pages du site, vérifié automatiquement. C'est le « Killer » des cours de récré, sans arbitre ni triche possible, avec le parrain comme commanditaire.
- **Taille** : moyenne. Comptes, Tierlist, figurines. Jamais de contrat sur les votes des Jungles, pour ne pas fausser les awards.

### 2. La tour (inattendue)
- **Ce que voient les amis** : une seule tour pour toute la bande, qui monte depuis le premier jour. Chacun pose un objet par jour (une affiche, un durag, un chat, une cloche) en le lâchant au bon endroit. Si elle s'écroule, le coupable porte un bonnet d'âne sur sa figurine jusqu'à la tour suivante ; la hauteur record reste affichée.
- **Ce qui est neuf** : un objet commun construit lentement à plusieurs pendant des semaines, où un seul geste ruine le travail de tous. « Est-ce que t'as une tour ? » devient le record de la bande.
- **Taille** : moyenne. Une bibliothèque libre de physique dans notre code, les figurines. La vue recule quand la tour monte : rien à faire défiler.

### 3. L'imitateur
- **Ce que voient les amis** : une question par semaine (« Ta réaction si on annule la soirée »). Chacun tire en secret un membre et répond comme lui. Les réponses apparaissent dans la bulle de la figurine imitée ; on devine qui imitait, et l'imité peut tamponner « Je dirais jamais ça » ou « C'est moi ».
- **Ce qui est neuf** : on ne devine pas qui a répondu, on devine qui a imité qui. La bande joue ses propres personnages, et la figurine prête sa voix à l'imitateur.
- **Taille** : moyenne. Comptes, figurines, bulle de l'accueil.

### 4. La planque
- **Ce que voient les amis** : chacun cache sa tête quelque part sur le site, dans ce qu'on voit sans défiler : derrière une affiche des Jungles, dans une carte d'une tierlist, sur le tampon de l'affiche. Les autres la cherchent ; la trouver, c'est la toucher. Classement des meilleurs cacheurs et des meilleurs chercheurs.
- **Ce qui est neuf** : le site entier devient le terrain de jeu, et ce sont les amis qui posent les cachettes dans le contenu des autres. Ça fait visiter des pages qu'on n'ouvre jamais.
- **Taille** : petite à moyenne. Têtes de la bande, comptes.

## Famille 2 · Un site plus vivant et interactif

### 5. La scène du comptoir
- **Ce que voient les amis** : à l'accueil, les figurines vivent sur le comptoir, et leur place dit la vérité : les jumeaux de goûts côte à côte, deux membres qui se sont mis en D se tournent le dos, celui qui n'a pas voté dort la tête sur le comptoir, le dernier gagnant porte la cloche. Toucher une figurine : elle dit pourquoi (« Le nain m'a mis en D »).
- **Ce qui est neuf** : des statistiques sans chiffre ni graphique, jouées par les figurines. La scène change toute seule avec ce que fait la bande. Va plus loin que « l'accueil avec la bande » du premier lot, qui montrait seulement qui avait répondu : ici, ce sont les relations.
- **Taille** : moyenne à grosse. Figurines 3D (une seule scène, poses calculées à l'avance pour le téléphone), données des Jungles et de la Tierlist.

### 6. L'étagère
- **Ce que voient les amis** : le profil devient une étagère au mur du comptoir. Chaque œuvre qu'on a défendue devient un objet : vinyle pour un son, cartouche pour un jeu, cassette pour un film, tome pour un manga, habillé de sa vraie pochette. On en prend un, il tourne dans la main ; un son joue son extrait.
- **Ce qui est neuf** : les goûts deviennent une collection qu'on manipule, pas une liste, et elle se remplit toute seule d'une édition à l'autre.
- **Taille** : moyenne. Catalogue d'œuvres, affiches servies par notre serveur, extraits déjà relayés.

### 7. La sonnette partagée
- **Ce que voient les amis** : quand quelqu'un appuie sur une sonnette rouge (valider un vote, publier une tierlist), ceux qui sont sur le site au même moment entendent un petit « ding » et voient sa tête passer au bord de l'écran. On peut lui renvoyer un coup de sonnette.
- **Ce qui est neuf** : la présence des amis passe uniquement par le bouton d'action du site : pas de liste « en ligne », pas de messagerie, juste le comptoir qui sonne. (La sonnette du premier lot ne servait que pendant le show.)
- **Taille** : moyenne. Temps réel poussé par notre serveur, sonnette déjà dessinée.

### 8. Les phrases et la voix de la bande
- **Ce que voient les amis** : sous la bulle de la figurine de l'accueil, « Ajouter une phrase » : on écrit ce qu'on a entendu sur Discord et on choisit la figurine. Le membre concerné peut l'enregistrer avec sa vraie voix ; la figurine la dit alors, bouche synchronisée. Une fois sur dix, la figurine dit la phrase d'un autre : toucher « C'est pas lui » gagne un point.
- **Ce qui est neuf** : l'accueil se remplit de l'oral de la bande, avec ses voix, et le widget devient un mini-jeu sans écran de plus. Les phrases quittent le code du dépôt public pour la base.
- **Taille** : petite pour les phrases, moyenne avec les voix. Figurine qui parle (déjà là), envoi de fichiers ; l'admin peut retirer une phrase.

## Famille 3 · Améliorer ce qui existe

### 9. Les discours jamais prononcés (cérémonie)
- **Ce que voient les amis** : pendant le vote, celui qui a proposé une œuvre nommée peut écrire son discours de victoire, une ligne. À la cérémonie, la diapo du gagnant l'affiche dans la bulle de sa figurine. À la fin du show, une diapo révèle les discours des perdants.
- **Ce qui est neuf** : chaque nommé a un enjeu et prépare sa mauvaise foi ; la fin de la cérémonie devient un best-of de ce qui n'a jamais été dit.
- **Taille** : petite. Nommés, diaporama, figurines. Possible pour cette édition.

### 10. L'œuvre qui divise (Jungles 2026)
- **Ce que voient les amis** : avec le nouveau modèle « X de l'année » et « Pire X », une même œuvre peut être proposée des deux côtés. Le site la repère seul ; à la cérémonie, une diapo la montre coupée en deux, moitié dorée, moitié déchirée, avec qui est dans quel camp. Et pour chaque « Pire X », l'affiche du gagnant se déchire en direct.
- **Ce qui est neuf** : un trophée né du contenu 2026, sans aucune question de plus à remplir.
- **Taille** : petite. Propositions, cérémonie.

### 11. Les nommés en tierlist
- **Ce que voient les amis** : après la cérémonie, chaque catégorie devient en un toucher une tierlist prête avec ses 8 nommés. On reclasse les gagnants à sa façon et on voit l'écart avec le vote officiel.
- **Ce qui est neuf** : les deux jeux du site se nourrissent l'un l'autre, et le débat d'après cérémonie a enfin un terrain.
- **Taille** : petite. Tierlist (création v2), nommés et affiches.

### 12. Le relooking par la bande (figurine personnalisable)
- **Ce que voient les amis** : quand la personnalisation arrivera, chacun garde sa figurine et ses réglages, mais une fois par an la bande propose et vote un accessoire pour chaque membre, comme aux Jungles. On peut le porter, ou le porter « sous protestation » (un petit tampon).
- **Ce qui est neuf** : l'avatar devient aussi un verdict des amis, pas seulement un réglage.
- **Taille** : moyenne. Moteur des figurines, mécanique propositions et vote des Jungles. Le choix des accessoires relève de la DA, donc du PO.

## Top 3
1. **Les discours jamais prononcés** : petit, drôle, utilisable dès cette cérémonie.
2. **Le contrat** : le jeu le plus neuf du lot, et il fait vivre la Tierlist et le reste du site.
3. **La scène du comptoir** : rend l'accueil vivant avec les figurines, sans un chiffre.
