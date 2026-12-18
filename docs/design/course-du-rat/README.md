# La course du rat

Jeu solo, sans fin, d'environ une minute. Le rat coureur (figurine « coureur ») file sur un long comptoir vu de derrière, change de couloir, saute, glisse et ramasse des tickets. Chaque jeu garde un meilleur score, que tout le monde voit.

Maquette jouable : `maquette/index.html` (servir le dossier, par exemple `python3 -m http.server`). Rien n'est construit sur le site tant que le PO n'a pas validé.

## Les règles
- **Trois couloirs** sur le plateau du comptoir. Le rat court tout seul, de plus en plus vite (de 10 à 24 couloirs par seconde en 70 s).
- **Gestes** : glisser à gauche ou à droite pour changer de couloir, vers le haut pour sauter, vers le bas pour glisser (en l'air, glisser fait retomber tout de suite). Au clavier : flèches ou ZQSD, Espace pour sauter, P ou Échap pour la pause.
- **Obstacles**
  | Objet | Que faire |
  |---|---|
  | Pile d'assiettes (basse) | sauter |
  | Ardoise du menu, suspendue | glisser dessous |
  | Cloche de service, caisse enregistreuse (hautes) | changer de couloir |
- **Un choc et c'est fini.** Le titre de fin dit ce qui a arrêté le rat : « Dans les assiettes », « Pris par l'ardoise », « Sous la cloche », « Contre la caisse ».
- **Score** : 1 point par couloir parcouru, 10 points par ticket. La carte « cote en hausse » (la courbe que tient le rat) double tout pendant 8 s.
- **Toujours un passage** : chaque rangée laisse au moins un couloir libre, et à pleine vitesse ce couloir est voisin du précédent.
- **Pendant la course** : en haut, le score, le prochain à dépasser (sa figurine et son score) et les tickets. « Tu passes devant… » s'affiche quand on dépasse quelqu'un.
- **Fin** : score, tickets, durée, rang, les deux voisins au classement, tampon « Record » si c'est le meilleur score de la personne. Une action principale : « Rejouer ».
- **Premier départ** : un compte à rebours avec les trois gestes et les trois obstacles en images. Ensuite, un compte à rebours court.

## Compte
- Jouable sans compte. Sans compte, le record reste sur l'appareil.
- Avec un compte, le meilleur score entre au classement visible de tous (prénom affiché et figurine choisie). Une ligne par personne : son meilleur score.

## Téléphone et ordinateur
- Plein écran, jamais de défilement. Vérifié à 390 x 664 et 1280 x 720, en clair et en sombre.
- Ordinateur : le classement à gauche, « Ce qui t'attend » et les touches à droite, la course au centre.
- Mouvements réduits : pas de secousse ni de rotation des tickets ; la course reste jouable.

## Son
Le son est l'affaire d'un autre chantier. Le jeu envoie un événement `minax:son` (`detail: { jeu: "course-du-rat", nom }`) à chaque moment utile : `depart`, `decompte`, `couloir`, `saut`, `glisse`, `atterrir`, `ticket`, `bonus`, `bonus-fin`, `depasse`, `choc`, `record`, `pause`, `reprise`.

## Images
Le rat de dos et penché vient du tour de la figurine (`docs/design/comptoir/images/tour-coureur.webp`, vues 10, 11 et 12, ombre retirée, 300 px de haut). Les têtes du classement viennent de `public/bande/tetes/`. Obstacles et décor sont dessinés par le code (aucune image externe).

## Réglages à confirmer avec le PO
Vitesse, écart entre obstacles, points par ticket et durée du bonus sont en tête du script de la maquette (`const R`). Les scores du classement de la maquette sont des exemples.
