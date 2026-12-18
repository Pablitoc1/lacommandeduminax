# Dernier étage (quiz à paliers en équipe)

Quiz de culture générale joué **ensemble**, à distance (vocal Discord à côté). Le groupe monte une cabine d'ascenseur sur 15 étages, une question par étage, de plus en plus dure. Chacun vote, la majorité répond pour tout le monde.

Demande du PO, le 18/12 : un quiz à paliers dans l'esprit des jeux télé où l'on monte vers un gros gain, en coopératif. Nom « Dernier étage » et cabine d'ascenseur gardés par le PO le 18/12. Univers, nom et look **100 % à nous** : aucun nom, décor, musique ni joker d'une émission existante, et pas l'univers du comptoir (chaque jeu a son monde). Maquette d'abord, puis feu vert du PO pour le construire sur le site (18/12, « go le jeu à l'air top »). Construit le 18/12 : `/jouer/etage`, tâche `docs/taches/T-dernier-etage.md`.

Maquette jouable : `maquette/index.html` (servir le dossier, par exemple `python3 -m http.server`). Les quatre autres joueurs y sont simulés.

## Le monde
Une cabine d'ascenseur d'hôtel des années 30 : velours bordeaux, laiton, portes dorées à motif en éventail, cadran à aiguille au-dessus de la porte. L'animateur est **l'interphone** de la cabine (grille de haut-parleur en laiton) : répliques courtes, liste `LIGNES` en tête du script. Les figurines des joueurs sont dans la cabine sur l'accueil.

Polices : Limelight (titres, lettres des choix), Big Shoulders Display (chiffres), Geologica (texte du site). Licence OFL, fichiers servis avec la maquette.

## Les règles
- **15 étages**, gains croissants de 100 à 1 000 000 (`R.gains`). Questions faciles aux étages 1 à 5, moyennes de 6 à 10, difficiles de 11 à 15.
- **Le vote** : chacun choisit A, B, C ou D (ou change d'avis) pendant le temps de l'étage (20 s au début, 45 s à la fin, `R.temps`). Les votes restent cachés ; on voit seulement qui a voté. Le vote se ferme quand tout le monde a voté ou à la fin du temps.
- **La majorité répond**. À égalité, le vote du **capitaine** tranche. Le capitaine change à chaque question (clé sur sa tête). Personne n'a voté : la cabine tombe.
- **Suspense** : « Réponse verrouillée », têtes de chacun sur son choix, puis la bonne réponse s'allume.
- **Juste** : les portes se ferment, la cabine monte d'un étage, les portes s'ouvrent sur la question suivante.
- **Faux** : la cabine tombe au dernier **étage de sécurité** passé (5 ou 10), ou au rez-de-chaussée, et on repart avec son gain.
- **Descendre** : à partir de l'étage 1, « Descendre avec X » est un cinquième choix du vote. S'il l'emporte, le groupe s'arrête et garde le gain de l'étage atteint.

## Les jokers (un de chaque par partie, joués par le capitaine)
- **Confiance** : on choisit un joueur ; pour cette question, son vote compte double.
- **Palier** : l'étage atteint devient un étage de sécurité (pas au rez-de-chaussée, ni sur un étage déjà sûr).
- **Service** : l'ascenseur de service, une autre question au même étage.

Un toucher sur un joker ouvre une fiche qui l'explique, avec « Utiliser » : c'est l'infobulle et la confirmation en un geste. Sur le site, seul le capitaine de l'étage a « Utiliser » (les autres voient « Le capitaine décide ») ; si le capitaine n'est plus là, l'hôte du salon décide.

Première version refusée par le PO (18/12, 21 h 14) : Frein de secours, Panne, Passe-partout.

## Écrans
Accueil (cabine qui s'ouvre, trois règles en image, salon), partie, fin (gain, tampon « Sommet », « Descendus » ou « Chute », bonnes réponses de chacun, nombre de réponses à l'unanimité, « Remonter »). Toujours sans défilement : vérifié à 390 x 664, 360 x 600, 720 x 900 et 1280 x 720.
- Téléphone : le puits de l'ascenseur à gauche (la cabine y monte), la question, les quatre choix en colonne, les joueurs, les jokers. Toucher le puits ouvre la liste des étages et des gains.
- Ordinateur : la liste des étages et des gains à gauche, la cabine y monte ; choix en 2 x 2 ; touches 1 à 4 ou A à D.

## Son
Effets seulement, en Web Audio, aucun fichier : sonnerie d'arrivée à deux notes à chaque étage, portes, montée, tic des 5 dernières secondes, battements du verrouillage, juste, faux, chute, jokers, sommet. Pas de musique : la boucle bossa de la première version a été refusée par le PO (18/12). La petite musique du jeu (règle du PO : chaque jeu a la sienne) se fera sur la planche d'écoute du fil son, puis passera par `jouerEffet`.

## Sur le site (construit le 18/12)
**Règle du PO (18/12) : tout jeu à plusieurs en direct passe par le système de salons existant.** Dernier étage utilise les salons de La balance : codes communs à tous les jeux, jeton d'appareil, flux SSE, jouable sans compte (pseudo et figurine). Le gain est fictif ; il pourrait devenir la monnaie maison prévue dans la progression.

Choix pris par Claude en construisant (à revoir avec le PO s'il le souhaite) :
- de 1 à 8 joueurs ; on peut jouer seul pour s'entraîner ; on peut monter en cours de partie (on vote dès l'étage en cours) ;
- réglages du salon, par l'hôte : temps « Court », « Normal » (20 à 45 s) ou « Long », et jokers « Avec » ou « Sans » ;
- seul le capitaine joue les jokers (voir plus haut) ;
- 120 questions de culture générale, 40 par niveau ; un salon ne repose pas une question déjà vue tant qu'il en reste ;
- effets sonores du site (cloche à l'ouverture des portes, couvercle au verrou, juste, faux, joker, victoire) ; **pas de musique** tant que le PO n'a pas écouté la sienne sur la planche.

Réglages dans `src/lib/etage.ts` : gains, étages de sécurité, temps par étage, temps du suspense et de la lecture.
