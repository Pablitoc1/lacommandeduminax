# Jeux solo avec classement, et le jeu de gestion

*R&D, 18/12/2026 au soir, à la demande du PO : « des jeux solo où tu peux jouer et progresser de ton côté et te comparer avec un classement avec les autres », plus son jeu de gestion (« dans l'esprit d'une ferme ou d'un village à faire grandir »). Rien à construire avant son choix. Aucun service externe.*

Déjà refusé, donc absent d'ici : le comptoir qui grandit, Plus ou moins, Qui a dit ça ?, un raid commun, un mercato d'actions, un royaume ou une île à gérer (avec pillage), un casse à 4, une survie sur une île, un tournoi de figurines. Et rien ne tourne autour du comptoir : le comptoir reste la DA du site, chaque jeu a son monde.

## Ce que La course du rat nous apprend
Le PO adore La course du rat. Ce qui marche, et que chaque idée ci-dessous reprend :
1. **Un membre, son délire, son monde.** Le Roi du mercato fuit les impôts : on comprend le jeu en une phrase, et le monde n'a rien à voir avec le comptoir.
2. **Un méchant qu'on reconnaît** (le contrôleur) et une fin qui raconte pourquoi on a perdu.
3. **Un geste simple, une partie courte**, qu'on relance tout de suite.
4. **Le prochain à dépasser**, affiché pendant la partie : le classement se vit en jouant, pas seulement à la fin.

## Le classement, pensé pour neuf amis
À neuf, un seul classement « à vie » se fige vite : le meilleur prend la tête et les autres arrêtent. Chaque jeu en a donc trois, au même endroit :
- **La semaine**, remise à zéro le lundi : tout le monde repart, un nouveau peut gagner.
- **Le record**, à vie, avec le tampon « Record » quand on le bat.
- **Pendant la partie**, le prochain à dépasser (déjà fait dans La course du rat) et, pour les jeux d'adresse, son **fantôme** : on voit l'ami juste au-dessus jouer sa meilleure partie à côté de la sienne. C'est ce qui rend un classement entre amis vivant ([leaderboards, the original and best social feature](https://www.gamedeveloper.com/design/leaderboards-the-original-and-best-social-feature-), [fantômes de Real Racing 3](https://pocketgamer.com/articles/048276/real-racing-3s-asynchronous-multiplayer-turns-ghosts-into-ai-competitors)).

Toutes les parties sont déjà gardées en base (`docs/taches/T-activite.md`) : ces classements s'appuient dessus. Et chaque jeu ci-dessous est pensé pour nourrir l'étape 3 de la roadmap (missions, XP, monnaie pour les accessoires des figurines) sans en dépendre.

---

## Famille 1 · Jeux d'adresse solo

### 1. Le sommet (le Randonneur et sa fée IA)
- **Le monde** : une montagne qui n'en finit pas, de la forêt au glacier puis à l'orage. Le Randonneur grimpe ; sa fée IA vole devant lui et éclaire la prochaine prise, avec un aplomb total.
- **La boucle** : toucher à gauche ou à droite pour attraper la prise que la fée éclaire ; laisser le doigt appuyé pour souffler sur une bonne prise (jauge de souffle). Mais la fée hallucine : une fois de temps en temps, elle annonce « Prise sûre » sur une prise qui s'effrite. Elle a des tics quand elle invente (elle cligne, sa bulle tremble, elle parle trop vite) : on apprend à la lire. Une chute ramène au dernier refuge. Une partie : une à trois minutes.
- **La progression** : chaque refuge atteint devient un point de départ ; de nouvelles montagnes s'ouvrent avec l'altitude ; du matériel se débloque (corde qui rattrape une chute, gants qui économisent le souffle). La fée reçoit des « mises à jour » : plus fiable, mais plus bavarde, ou l'inverse, au choix du joueur.
- **Le classement** : altitude atteinte, par montagne et par semaine. Le fantôme du voisin grimpe à côté.
- **Ce qui est neuf** : on ne joue pas contre le décor, on joue contre la confiance qu'on fait à son guide. Une satire de l'IA qui colle au personnage, qu'aucun jeu d'escalade ne fait.
- **Taille** : moyenne à grosse. Le Randonneur et sa fée existent déjà en figurines ; poses d'escalade à rendre avec le moteur (comme le rat) ; musique : petite marche de montagne qui s'emballe.

### 2. Le max (le Gorille)
- **Le monde** : une salle de muscu en sous-sol, néons, miroirs, poussière de magnésie. Le Gorille, seul, face à la barre.
- **La boucle** : trois mouvements, trois gestes : développé couché (pousser), squat (tenir et relâcher en rythme), soulevé de terre (glisser vers le haut sans à-coup). Plus la charge est lourde, plus la barre tremble : il faut la garder droite en contrant du doigt. Le Gorille rougit, les veines sortent, le miroir se fissure au record. Une séance : environ une minute.
- **La progression** : le Gorille prend du muscle d'une séance à l'autre, et ça se voit. Un muscle trop travaillé fatigue et récupère en quelques heures réelles : on alterne les trois mouvements comme à la salle. Plus tard, avec la personnalisation des figurines, cette carrure peut passer sur la figurine du joueur, partout sur le site.
- **Le classement** : « le total », la somme des trois meilleures charges, et le plus fort de la semaine.
- **Ce qui est neuf** : la progression ne reste pas dans le jeu, elle se voit sur l'avatar ; et la fatigue impose le rythme d'une vraie salle, ce qui donne une raison de revenir demain sans rien forcer.
- **Taille** : moyenne. Une seule scène, fixe, donc légère sur téléphone ; poses du Gorille à rendre avec le moteur ; musique : basse lourde de salle de sport.

### 3. Les neuf vies (le Chat)
- **Le monde** : les toits d'une ville la nuit. En bas, tout en bas, quelqu'un appelle « Habiboo ». Le Chat descend.
- **La boucle** : le Chat tombe de toit en balcon, de store en antenne ; glisser pour dériver, toucher pour se retourner et retomber sur ses pattes. Un store bien pris fait rebondir et ralentir, un pigeon attrapé au vol rapporte gros. Mal atterrir coûte une vie. Une partie dure neuf vies.
- **La progression** : chaque immeuble descendu en ouvre un plus haut ; des colliers se débloquent (un rebond de plus, un ralenti) ; les vies perdues restent comme des petites marques sur le collier du Chat en fin de partie.
- **Le classement** : étages descendus en neuf vies, par semaine et à vie ; le fantôme du voisin tombe à côté.
- **Ce qui est neuf** : les neuf vies du chat sont la règle du jeu, et l'appel « Habiboo » est son but : le délire du membre fait le jeu.
- **Taille** : moyenne. Façades dessinées par le code (on peut repartir de la rue du rat), poses du Chat ; musique : jazz de toits, la nuit.

---

## Famille 2 · Le jeu de gestion

Ce que le PO demande : une progression très satisfaisante, quelque chose qui grandit, un classement. Trois mondes, tous solo, sans pillage ni territoire commun.

### 4. La tour du Roi gobelin
- **Le monde** : « Est-ce que tu as une tour ? » Le Roi gobelin, lui, en a une, et elle monte. Chaque étage est une salle : cuisine, forge, dortoir, trésor, salle du trône. Ses gobelins montent et descendent l'escalier.
- **La boucle** : on ajoute des étages, on y loge des gobelins, les salles produisent même quand on n'est pas là ; en revenant, on voit ce qu'ils ont fait. Deux contraintes rendent chaque choix intéressant : tout ce qui est produit en bas doit monter par l'escalier (l'ordre des étages compte), et **la tour penche** : une forge ou un trésor trop haut la fait pencher, il faut équilibrer à gauche et à droite et poser des contreforts. Trop penchée, le haut s'écroule et les gobelins dégringolent.
- **La progression** : chaque palier de hauteur ouvre une salle nouvelle et plus folle (une cage à dragon, une catapulte, un balcon royal). La vue recule à mesure que la tour monte : elle tient toujours dans l'écran du téléphone, sans défiler. Quand on veut, on rase la tour pour en rebâtir une plus haute, avec un bonus qui reste (une couronne de plus).
- **Le classement** : la hauteur. L'écran du classement est un horizon : les tours de tous côte à côte, la sienne parmi elles. Toucher une tour, c'est la visiter.
- **Ce qui est neuf** : de la gestion à la verticale où l'équilibre compte, et un classement qui se regarde comme un paysage. La phrase culte devient enfin une question à laquelle on peut répondre. (« La tour » du lot du 17/12, écartée, était une tour commune à empiler, d'adresse ; celle-ci est la sienne, à gérer.)
- **Taille** : grosse (un brief). La tour se dessine dans le code ; la production pendant l'absence se calcule par notre serveur à l'ouverture, sans temps réel et sans triche possible ; poses du Roi gobelin et de gobelins anonymes avec le moteur ; musique : fanfare de gobelins.

### 5. L'hibernation (l'Ours)
- **Le monde** : une forêt, une rivière, une tanière. L'Ours se réveille maigre le lundi. Le dimanche soir, l'hiver tombe.
- **La boucle** : une saison dure une semaine réelle. On plante des buissons de baies (ils poussent en heures réelles), on pose des ruches (du miel, et des piqûres), on construit un barrage pour le saumon qui remonte à heures fixes, on range la tanière (mal rangé, ça pourrit). Le choix de chaque visite : manger maintenant pour grossir, stocker pour plus tard, ou planter pour la semaine.
- **La progression** : les arbres plantés grandissent d'une saison à l'autre : la forêt devient vraiment la sienne, comme une ferme qui grandit sur des mois. L'Ours garde ses talents (pêcheur, apiculteur, cueilleur) et sa tanière s'agrandit.
- **Le classement** : **la pesée**, chaque dimanche à 21 h. Les ours de tous montent sur la balance, du plus maigre au plus gros, puis tout le monde s'endort. Le lundi, nouvelle saison. Le record à vie garde le plus gros ours jamais pesé.
- **Ce qui est neuf** : la saison de jeu colle à la semaine réelle et finit par un rendez-vous commun, la pesée du dimanche soir. Le long terme (la forêt) et le court terme (le poids de la semaine) ne se mélangent pas : un nouveau peut gagner dès sa première semaine.
- **Taille** : grosse (un brief). Comme la tour, tout se calcule par notre serveur à l'ouverture ; poses de l'Ours avec le moteur ; musique : guitare au coin du feu, qui ralentit vers l'hiver.

### 6. La laverie du Parrain
- **Le monde** : une laverie automatique de quartier. Officiellement, le Parrain lave du linge. Les sacs de billets arrivent par la porte de derrière.
- **La boucle** : on lave l'argent dans les machines (charger, programme, sécher, plier en liasses), on rachète un à un les commerces de la rue pour en faire des façades (pizzeria, fleuriste, onglerie), chacun lave plus mais se remarque plus. Une jauge de soupçon monte. Trop haute : **contrôle fiscal**, dix secondes pour tout cacher dans les tambours avant que le contrôleur entre. C'est le contrôleur des impôts de La course du rat : les deux jeux partagent la même ville, et le Roi du mercato passe parfois en courant dans la rue.
- **La progression** : la rue devient la sienne, commerce par commerce, puis le quartier ; le costume et la voiture du Parrain changent avec la fortune.
- **Le classement** : la fortune propre, celle qu'on peut déclarer.
- **Ce qui est neuf** : une gestion à l'envers, où il faut devenir énorme en restant petit aux yeux du fisc. Et un premier lien entre deux jeux du site, par un méchant commun.
- **Taille** : grosse (un brief). Rue et contrôleur repris de La course du rat ; poses du Parrain avec le moteur ; musique : mandoline et tambours de machines.

---

## Recommandation
**Pour le jeu de gestion : La tour du Roi gobelin.** C'est la plus satisfaisante à voir grandir (une tour qui monte, étage par étage, tient naturellement dans un écran de téléphone), elle repose sur la phrase la plus connue du groupe, et son classement en horizon est une image qu'on a envie de partager. L'hibernation vient juste après si le PO préfère une ferme plus douce avec un rendez-vous chaque semaine.

**Pour les jeux solo : Le sommet**, le plus neuf des trois (le guide qui ment), puis Les neuf vies, qui réutilise la rue de La course du rat.

**Top 3, dans l'ordre**
1. La tour du Roi gobelin
2. Le sommet
3. L'hibernation

Prochaine étape proposée : une maquette jouable du choix du PO, comme pour La course du rat, avec sa petite musique.
