# La tour du Roi gobelin

Jeu idle solo. « Est-ce que tu as une tour ? » : la tour du Roi gobelin monte étage par étage, chaque étage est un métier, des ouvriers y fabriquent de l'or et un troll le monte au trésor. On fait éclore des gobelins uniques, on les nomme chefs, on les envoie en expédition. Idée n° 4 du lot `docs/idees/2026-12-18-jeux-solo-et-gestion.md`.

- Conception complète : document « La tour du Roi gobelin · conception » (Claude Docs, https://claude.ai/artifact/EZJvR9esvbp7Tn8jb6yoXQ). Validée par le PO le 18/12 (`docs/decisions/validees/2026-12-18-tour-gobelin-conception.md`).
- Maquette jouable de l'étape 1, en 3D : `maquette/index.html` (servir le dossier, par exemple `python3 -m http.server`), artifact `0e9f1617-48e1-4f5f-8087-1dd276057c1f`. Tout y va beaucoup plus vite que dans le vrai jeu. `?test` dans l'adresse expose `window.__tour` ; `?test&jouer` saute l'écran de départ.

## Historique
- v1 (18/12, 22 h 45) : salles à poser, poids, tour qui penche. Refusée : « un manque de logique », « le système de salle trop lourde pas ouf ».
- v2 (18/12, 23 h 05) : un idle simple en 2D (un métier par étage, chefs, tour neuve). Le PO : « l'idée est là » mais « trop basique » ; il veut une progression plus profonde, inspirée des jeux à succès, et des modèles dans la lignée des figurines 3D.
- Conception approfondie (18/12, 23 h 17), validée à 22 h 33 (heure du PO) : « je suis ok avec toutes tes reco go ».
- v3 (18/12, fin de soirée) : maquette 3D de l'étape 1, ce dossier.
- v3.1 (19/12, 0 h 30) : retours du PO (« on est sur le bon chemin ») : ouvriers qui vont au poste, travaillent, portent leur production à la caisse et paniquent au feu ; gobelins et expéditions qui apparaissent quand ils servent ; gong qui arrive tout seul ; classement réduit à un bouton avec le rang ; boutique de l'étage refaite (images 3D, piste des paliers, jauges).
- v3.2 (19/12, 0 h 50) : retours du PO (« le shop cache la tour », « trop d'événements », « les gobelins tapent le vide vers la caméra », « la tour est super moche ») : boutique en une rangée qui se replie quand on fait défiler ; une seule feuille « La troupe » (gobelins et expéditions) ; un événement à la fois ; gobelins de profil qui frappent l'objet de leur poste ; tour refaite (une couleur et une lumière par étage, pierre, charpente, toit, monte-charge à l'air libre).
- v3.3 (19/12, 1 h 20) : retours du PO (« un jeu chill satisfaisant et progressif », « beaucoup moins d'événements », « je ne comprends pas trop le système de chef », « il manque des indicateurs », pas convaincu par la caisse pleine) : plus de caisse qui bloque ; événements rares qui passent seuls ; chef réduit à un bonus en % et un pouvoir automatique ; chiffres partout (bonus, expérience, gain avant de nommer).

## Le rendu 3D (`maquette/moteur.js`)
- Même technique que les figurines du site : des volumes mathématiques soudés, dessinés par la carte graphique du téléphone (pas de fichier 3D, pas de bibliothèque).
- Vue orthographique un peu plongeante (`TILT`) : chaque étage est rendu une fois en image qui couvre exactement une hauteur d'étage, et les images s'empilent sans couture. Le pied, l'échafaudage et le trésor (avec le toit) ont leur image.
- Chaque étage a sa matière et sa lumière : planches pourries et lanterne (décharge), briques rouges et four (fonderie), pierre sombre et braise (forge), carreaux verts (brasserie), tentures violettes et tapis (marché noir), pierre bleue à runes et chaudron vert (alchimie). La pièce est plus sombre que la charpente extérieure, éclairée par sa propre lumière.
- Les murs sont coupés (on voit l'épaisseur des pierres), deux poteaux tordus et leurs contrefiches encadrent chaque étage, de la mousse pousse sur les poutres. Le monte-charge est dehors, à droite, sur un échafaudage en croix. Le toit est pentu, en bardeaux, sa pointe penche.
- Paliers de décor à 25 puis 100 ouvriers : soubassement en bois, puis frises dorées.
- Les gobelins sont assemblés à partir de pièces : oreilles (pointues, tombantes, en chou, immenses percées), nez (crochu, patate, long), dents, yeux, coiffe (casque trop grand, bonnet, lunettes de soudeur, bandeau), ventre, couleur de peau et de tenue, outil du métier. Les légendaires portent un durag, un chat sur la tête ou une mini-fée.
- Le Roi gobelin est sa vraie figurine (`roi.js` = copie de `docs/design/comptoir/figurines/gobelin.glsl`). Le troll, la cabine du monte-charge, l'oeuf, la pépite et le rat sont faits de la même façon.
- Les ouvriers ont sept images : trois pour travailler (outil levé, à mi-course, frappé), deux pour marcher, deux pour porter (sac, lingots, épée, tonnelet, caisse, fiole selon le métier). Ils sont vus de profil (angle `PROFIL`) : l'outil part vers le côté, jamais vers l'écran. Chaque métier a six postes (`STATIONS`) placés devant un objet du décor (tas d'ordures, gueule du four, enclume, cuve, caisses, chaudron) ; l'ouvrier s'y tourne vers l'objet, frappe, et des éclats en sortent au moment du coup (`ECLATS` : poussière, étincelles, bulles, pièces). Puis il porte à la caisse et revient ; au feu, tout le monde court. Ils ont toujours un outil en main, même au premier niveau (« vieux outils »). La fiche d'un gobelin le fait tourner en direct.
- Les gobelins qui partent en expédition sortent par la porte du pied de la tour ; au retour, ils rentrent avec un sac.
- Les rendus passent par une file d'attente (14 ms par image au plus) et sont gardés en mémoire.

## Les règles de la maquette (réglages dans `R` et `METIERS`)
- Six étages : décharge, fonderie, forge, brasserie, marché noir, alchimie. Production ×6 et prix ×9 d'un étage à l'autre. Ouvriers : +12 % de prix chacun, production ×2 à 10, 25, 50, 100 et 200. Outils : ×2 par niveau, des vieux outils au mithril.
- Chaque étage remplit sa caisse, sans limite : un étage ne s'arrête jamais. Le monte-charge reste la limite de ce qui arrive au trésor.
- Le monte-charge descend, ramasse les caisses étage par étage, remonte et vide au trésor. Niveau : capacité ×2, vitesse +8 %, prix ×2,6. La carte du monte-charge compare ce que la tour produit et ce que le troll monte.
- Boutique de l'étage (« comptoir » en bas) : une rangée de trois achats, recruter (avec le palier en cours), outils, chef. Elle se replie quand on fait défiler la tour et revient quand on touche un étage ou son en-tête. Sur ordinateur, elle reste à droite.
- Début de partie : seul l'étage et sa boutique. Le bouton rond de la troupe (un oeuf, en haut) apparaît avec le premier oeuf (cadeau du Roi à 10 ouvriers dans la décharge) ; l'onglet Expéditions s'active avec le premier gobelin ; la première expédition rapporte toujours un oeuf.
- La troupe : une feuille, deux onglets. Gobelins : les oeufs, puis la troupe triée (ceux qui ne font rien d'abord), avec ce que fait chacun (chef de quel étage et son bonus, expédition et temps restant, repos) et deux boutons directs « Chef » et « Partir ». Expéditions : chaque lieu avec ses chances ; on remplit trois places, « Équipe conseillée » choisit les gobelins libres (Fouineur d'abord) sans retirer de chef, le butin estimé et la chance d'oeuf se mettent à jour. Les expéditions en cours s'affichent en haut de l'écran avec leur temps.
- Oeufs : cadeaux du Roi (10 ouvriers, 3 et 5 étages), les expéditions, la pépite. Rareté tirée à l'éclosion : commun 70 %, rare 22 %, épique 7 %, légendaire 1 %, légendaire garanti au 30e oeuf. Commun ×1, rare ×1,5, épique ×2,5, légendaire ×4 ; 1, 2, 2 et 3 traits ; niveau max 10, 20, 30, 40.
- Traits : Costaud, Malin, Fouineur, Bricoleur, Chanceux, Bagarreur, Gourmand, Flemmard. 
- Chef, en une phrase : il fait produire son étage plus vite (bonus affiché en %, 0,25 × rareté × (1 + 0,15 par niveau au-dessus de 1)), le fait tourner quand on n'est pas là, et son pouvoir se déclenche tout seul (il crie dans une bulle). Pouvoirs : Coup de fouet (toutes les 90 s, ×3 pendant 20 s), Heures sup' (toutes les 2 min, 30 s de production d'un coup), Chanson (toutes les 100 s, son étage et les voisins ×1,5 pendant 30 s).
- Indicateurs : l'enseigne de chaque étage montre le chef et son bonus (ou « Sans chef ») ; la troupe résume chefs, gobelins en route et libres, et l'or gagné grâce aux chefs ; chaque gobelin affiche son bonus et sa barre d'expérience ; la fiche donne le bonus, ce que rapporte le niveau suivant et l'expérience ; avant de nommer un chef, chaque choix montre le gain en or par seconde, le meilleur est signalé. Retraite : la moitié de l'expérience va à un autre gobelin.
- Expéditions : marais (30 s, « 15 min »), mine (60 s, 3 étages), village (120 s, 5 étages). Jusqu'à trois gobelins ; or, chance d'oeuf, expérience, récit selon le lieu et les traits, bosse possible (40 s de repos).
- Jeu calme : un seul événement à la fois, puis 90 s de calme (`R.calme`), et tout événement passe tout seul.
- Incidents toutes les 7 à 11 min à partir de 3 étages : petit feu (65 %, production ÷2, s'éteint seul en 25 s ou en 3 touches ; le Bricoleur l'éteint) ou rats (ils grignotent la caisse et repartent seuls en 25 s ; le Bagarreur les chasse).
- Pépite toutes les 150 à 240 s : frénésie ×3, or, oeuf ou monte-charge ×3.
- Gong du roi : il apparaît tout seul (à partir de 2 étages, toutes les 5 à 8 min) et reste 14 s ; on le touche pour jouer : 8 battements sur le tempo de la musique, chaque coup juste ajoute 25 % pendant 20 s.
- Classement : un bouton avec ton rang ; il ouvre l'horizon des plus hautes tours (exemple). Le Roi annonce quand tu dépasses quelqu'un. Bouton « 8 h plus tard » pour voir l'absence.
- Musique : la fanfare gobeline de la v2 ; cloches à 3 étages, choeur à 5.

## Rythme simulé (joueur qui achète au mieux)
Étages 2 à 6 vers 30 s, 80 s, 140 s, 5 min 30 et 9 min. Le monte-charge reste un objectif constant (niveau 12 à 10 min).
