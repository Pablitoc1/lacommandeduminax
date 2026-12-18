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

## Le rendu 3D (`maquette/moteur.js`)
- Même technique que les figurines du site : des volumes mathématiques soudés, dessinés par la carte graphique du téléphone (pas de fichier 3D, pas de bibliothèque).
- Vue orthographique un peu plongeante (`TILT`) : chaque étage est rendu une fois en image qui couvre exactement une hauteur d'étage, et les images s'empilent sans couture. Le pied, l'échafaudage et le trésor (avec le toit) ont leur image.
- Trois décors par étage selon le nombre d'ouvriers : bois (moins de 25), pierre (25), dorures (100).
- Les gobelins sont assemblés à partir de pièces : oreilles (pointues, tombantes, en chou, immenses percées), nez (crochu, patate, long), dents, yeux, coiffe (casque trop grand, bonnet, lunettes de soudeur, bandeau), ventre, couleur de peau et de tenue, outil du métier. Les légendaires portent un durag, un chat sur la tête ou une mini-fée.
- Le Roi gobelin est sa vraie figurine (`roi.js` = copie de `docs/design/comptoir/figurines/gobelin.glsl`). Le troll, la cabine du monte-charge, l'oeuf, la pépite et le rat sont faits de la même façon.
- Les ouvriers ont sept images : trois pour travailler (outil levé, à mi-course, frappé), deux pour marcher, deux pour porter (sac, lingots, épée, tonnelet, caisse, fiole selon le métier). Chacun va à son poste, travaille, porte à la caisse, revient ; au feu, tout le monde court. La fiche d'un gobelin le fait tourner en direct.
- Les rendus passent par une file d'attente (14 ms par image au plus) et sont gardés en mémoire.

## Les règles de la maquette (réglages dans `R` et `METIERS`)
- Six étages : décharge, fonderie, forge, brasserie, marché noir, alchimie. Production ×6 et prix ×9 d'un étage à l'autre. Ouvriers : +12 % de prix chacun, production ×2 à 10, 25, 50, 100 et 200. Outils : ×2 par niveau, des mains nues au mithril.
- Chaque étage remplit sa caisse (15 s de production). Caisse pleine : l'étage s'arrête.
- Le monte-charge descend, ramasse les caisses étage par étage, remonte et vide au trésor. Niveau : capacité ×2, vitesse +8 %, prix ×2,6. La carte du monte-charge compare ce que la tour produit et ce que le troll monte.
- Début de partie : seul l'étage et sa boutique. Le bouton Gobelins apparaît avec le premier oeuf (cadeau du Roi à 10 ouvriers dans la décharge), Expéditions avec le premier gobelin ; la première expédition rapporte toujours un oeuf.
- Oeufs : cadeaux du Roi (10 ouvriers, 3 et 5 étages), les expéditions, la pépite. Rareté tirée à l'éclosion : commun 70 %, rare 22 %, épique 7 %, légendaire 1 %, légendaire garanti au 30e oeuf. Commun ×1, rare ×1,5, épique ×2,5, légendaire ×4 ; 1, 2, 2 et 3 traits ; niveau max 10, 20, 30, 40.
- Traits : Costaud, Malin, Fouineur, Bricoleur, Chanceux, Bagarreur, Gourmand, Flemmard. Pouvoirs de chef : Coup de fouet (×5, 20 s), Heures sup' (une minute livrée au trésor), Chanson de travail (voisins ×1,5, 30 s).
- Chef : bonus 1 + 0,25 × rareté × (1 + 0,15 par niveau au-dessus de 1). Seuls les étages avec un chef produisent pendant l'absence. Retraite : la moitié de l'expérience va à un autre gobelin.
- Expéditions : marais (30 s, « 15 min »), mine (60 s, 3 étages), village (120 s, 5 étages). Jusqu'à trois gobelins ; or, chance d'oeuf, expérience, récit selon le lieu et les traits, bosse possible (40 s de repos).
- Incidents toutes les 50 à 80 s à partir de 2 étages : incendie (3 coups, le Bricoleur éteint seul) ou rats (ils mangent la caisse, le Bagarreur les chasse seul).
- Pépite toutes les 40 à 70 s : frénésie ×3, or, oeuf ou monte-charge ×3.
- Gong du roi : il apparaît tout seul (à partir de 2 étages, toutes les 70 à 120 s) et reste 14 s ; on le touche pour jouer : 8 battements sur le tempo de la musique, chaque coup juste ajoute 25 % pendant 20 s.
- Classement : un bouton avec ton rang ; il ouvre l'horizon des plus hautes tours (exemple). Le Roi annonce quand tu dépasses quelqu'un. Bouton « 8 h plus tard » pour voir l'absence.
- Musique : la fanfare gobeline de la v2 ; cloches à 3 étages, choeur à 5.

## Rythme simulé (joueur qui achète au mieux)
Étages 2 à 6 vers 30 s, 80 s, 140 s, 5 min 30 et 9 min. Le monte-charge reste un objectif constant (niveau 12 à 10 min).
