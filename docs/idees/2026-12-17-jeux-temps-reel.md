# Jeux en temps réel, à distance

Demande du PO (17/12, 23 h 43) : des mini-jeux et jeux de société en temps réel, pour jouer ensemble à distance, souvent en vocal Discord à côté. Exemple cité : un jeu de spectre (deviner une position à partir d'un indice), « à notre sauce ».

Maquette (téléphone et ordinateur, cadran manipulable) : artifact `87c268c9-d606-4f3c-908a-2c962aa533af` (« Jeux en temps réel · La balance »).

Rien n'est construit avant l'accord du PO.

## 1. Le socle : les salons

Ce que voient les amis :
- **Créer un salon** depuis le widget « Jouer » de l'accueil : un code de 4 lettres (`KBAB`) et un lien `lacommandeduminax.com/jouer/KBAB`, à coller sur Discord.
- **Rejoindre** : ouvrir le lien, ou taper le code. Les têtes des présents s'affichent ; une tête se grise quand quelqu'un perd le réseau, et revient toute seule.
- Le créateur lance la partie. S'il part, la main passe au suivant.
- Le salon disparaît une fois vide.

Comment ça marche, sans aucun service externe ni nouvelle dépendance :
- **Tout tourne dans notre application, sur notre VPS.** Chaque site (préproduction, production) est un seul processus Node : l'état des salons vit dans sa mémoire, et c'est lui qui arbitre (personne ne peut tricher depuis son téléphone).
- **Le serveur pousse, le téléphone envoie.** Chaque joueur reçoit les changements par un flux SSE (`EventSource`, `GET /api/salons/<code>/flux`), standard du navigateur, qui passe tel quel par Caddy. Ses gestes partent en `POST /api/salons/<code>`. Le déplacement d'une tête est envoyé au plus 10 fois par seconde : on voit les autres bouger en direct.
- **Pourquoi pas WebSocket** : Next.js ne les gère pas sans remplacer son serveur ; le SSE suffit pour 12 joueurs (données serveur vers joueurs en continu, gestes rares dans l'autre sens), se reconnecte tout seul et ne demande rien de plus à Caddy.
- **Reprise** : un jeton par appareil (cookie), donc un téléphone qui se met en veille retrouve sa place.
- **En base** : seulement la fin de partie (jeu, date, joueurs, points, indices), pour l'historique et le récap. Les salons en cours ne sont pas gardés.
- **Limites** : 12 joueurs par salon, 50 salons, salons vides effacés après 15 minutes, tout salon après 4 heures, gestes limités par joueur.
- **Une limite à connaître** : une mise à jour du site redémarre l'application et ferme les salons en cours. En préproduction, ça arrive à chaque fusion ; en production, seulement quand le PO lance une mise en production.
- **Réutilisable** : le socle (salons, présence, tours, minuteur, points) ne connaît pas les règles. Chaque jeu est un module de règles et ses écrans ; les jeux suivants coûtent beaucoup moins cher.

Par défaut (à confirmer par le PO) : on joue **sans compte**, avec un pseudo et une figurine choisie (comme la Tierlist) ; un membre connecté a sa figurine et ses parties sont comptées.

## 2. Le premier jeu : La balance

Le nom : la balance à aiguille du comptoir, et « balancer » un indice (celui qui sait balance). Jeu original sur le principe du spectre : ni le nom, ni les cartes, ni le visuel d'un jeu existant.

Une manche :
1. **Une carte, deux bouts**, sur la bande et son monde : « Arrive à l'heure / Arrive demain », « Repas de pauvre / Repas de roi », « Aucune autorité / Le patron ».
2. **La balance** (un joueur, chacun son tour) voit seule où penche la cible sur le cadran, et balance un indice. Trois sortes d'indices : **un mot** (« Je suis en bas »), **un membre de la bande** (sa figurine) ou **une œuvre** (une affiche du catalogue).
3. **Tous les autres glissent leur tête** sur le cadran, en même temps, et voient les têtes des autres bouger. Sonnette « Je pose » quand on est sûr ; minuteur de 45 secondes.
4. **Révélation** : la cible apparaît. 4, 3 ou 2 points selon la distance, 0 hors cible. La balance gagne la moyenne des autres : elle a intérêt à être claire.

Une partie = chacun est la balance une fois (20 minutes à 6). Le plus proche de chaque manche porte le tampon « Dans le mille ». À la fin : podium et les indices de la partie, gardés dans l'historique.

Ce qui est à nous :
- Les cartes parlent de la bande, et les membres peuvent en écrire (pile de cartes, comme la pile du parrain).
- L'indice peut être un membre ou une œuvre : le contenu de la bande au centre, pas seulement des mots.
- Le cadran, les têtes de figurines, la sonnette rouge et le jaune des points viennent du comptoir.

Écrans (maquette) : salon, indice de la balance, deviner (téléphone et ordinateur), révélation. Règles du PO respectées : jamais de défilement, barre des joueurs en haut, cadran au centre, action en bas au centre sur téléphone comme sur ordinateur ; sur ordinateur, les manches passées à gauche et la figurine de la balance à droite.

Taille : moyenne à grosse (socle compris). Le socle d'abord, puis le jeu.

## 3. Pour la suite : d'autres jeux temps réel

Aucune de ces idées n'est déjà dans `docs/idees/`.

### À qui ce son ?
- **Ce que voient les amis** : un extrait de 30 secondes d'un son proposé par un membre aux Jungles. Le premier qui tape la sonnette dit à qui il appartient (une figurine à toucher). Bonus s'il trouve aussi le titre.
- **Ce qui est neuf** : on ne devine pas la chanson, on devine les goûts des amis, avec leurs vraies réponses des Jungles.
- **Taille** : moyenne. Extraits déjà relayés par notre serveur, catalogue, réponses des Jungles.

### La file
- **Ce que voient les amis** : chacun reçoit en secret un numéro de 1 à 100 et un thème (« À quel point tu aurais peur »). Chacun dit une réponse sur Discord ; ensemble, il faut ranger les figurines dans la file d'attente du comptoir, du plus petit au plus grand, sans jamais dire son numéro.
- **Ce qui est neuf** : un jeu coopératif où la bande gagne ou perd ensemble ; la file du comptoir se réordonne en direct sous les doigts de tous.
- **Taille** : petite une fois le socle fait.

### Le mercato
- **Ce que voient les amis** : une mission absurde (« Braquer une banque », « Survivre à une randonnée »). Chacun a un budget et des enchères en direct, sonnette pour surenchérir, pour recruter les figurines de la bande (et des œuvres comme renforts). À la fin, tout le monde vote pour la meilleure équipe.
- **Ce qui est neuf** : les enchères portent sur la bande elle-même ; « qui t'achètes le plus cher » devient le vrai sujet.
- **Taille** : moyenne.

### Le pire take en direct
- **Ce que voient les amis** : un sujet, 30 secondes pour écrire son avis le plus indéfendable, anonyme. La bande vote en direct, l'auteur du gagnant est révélé, et ce take rejoint les candidats du trophée « Pire take » des prochaines Jungles.
- **Ce qui est neuf** : les soirées de jeu alimentent les awards de l'année suivante.
- **Taille** : petite une fois le socle fait.

## Recommandation
1. Construire le socle des salons, puis La balance, en préproduction.
2. Ensuite, dans l'ordre : À qui ce son ?, Le pire take en direct, La file, Le mercato.
