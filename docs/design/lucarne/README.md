# La lucarne · foot à grosses têtes (maquette)

Jeu de foot en un contre un, vu de côté, avec nos figurines 3D à grosse tête et un pouvoir chacune. Genre arcade « foot à grosses têtes » ; nom, terrain, pouvoirs, musique et sons sont à nous. Maquette jouable seulement : rien n'est sur le site avant le feu vert du PO.

- Maquette en ligne (privée, à partager depuis sa page) : artifact `716a9307-a3fa-4158-94dd-bb0ec21e5c53`.
- Musique : partition `lucarne` sur la planche d'écoute (artifact `6c9e6f81-2a38-4336-81aa-44edd4aa2df3`), à écouter par le PO avant le site.
- Ouvrir en local : `python3 construire-modeles.py` (produit `maquette/modeles.js`), puis servir `maquette/` (`python3 -m http.server`) et ouvrir `index.html`. `?test` expose `window.__lucarne` pour les essais automatiques ; `essai.html` montre les figurines dans leurs poses.

## Le match
- 60 secondes, le plus de buts gagne ; égalité = but en or. Terrain de 18 unités, buts de 3,3 de haut, plafond invisible.
- Commandes : clavier ← → bouger, ↑ sauter, Espace frapper, Entrée pouvoir. Téléphone : deux flèches à gauche, Pouvoir, Frappe et Saut à droite. Jouable debout (la caméra suit le ballon) et couché.
- La jauge de pouvoir monte avec le temps (30 s), les frappes et les têtes. Pleine, on lance le pouvoir.
- Un tir à pouvoir part tout de suite si le ballon est proche, sinon il s'arme pour la prochaine frappe (6 s).

## Les pouvoirs
| Figurine | Pouvoir | Effet |
|---|---|---|
| Le Nain | La galerie | Le ballon file sous terre et ressort devant le but. |
| Le Roi gobelin | La tour | Une tour de pierre garde le but 6 s (« Est-ce que tu as une tour ? »). |
| Le Chat | Le chat bondit | Le chat saute sur la tête de l'adversaire : sonné 3 s (« Habiboo ! »). |
| Le Parrain | La valise | Une valise de billets attire l'adversaire loin de son but. |
| Le Randonneur | La fée | La fée frappe à sa place, en pleine lucarne ; une tête peut la contrer. |
| Le Roi du mercato | Le transfert | Il prend la place de l'adversaire et file plus vite 3 s. |
| Le Gorille | Le séisme | Coup au sol : l'adversaire est sonné et le ballon s'envole. |
| L'Ours | Le grizzli | Il devient géant 6 s. |
| Le Dealer | Le bonneteau | Trois ballons partent, un seul est le vrai. |

## Solo, tournoi et classement
- Tournoi de 8 matchs contre les autres figurines, de plus en plus fortes (niveau 0,12 à 1). Points par victoire : 100 + 40 par tour + 25 par but d'écart. Progrès gardés sur l'appareil (`lucarne:progres`).
- L'ordinateur (`creerIA`) : vitesse, frappe, réflexes et absences dépendent du niveau ; il défend sur les tirs, se replace quand le ballon est derrière lui et utilise son pouvoir au bon moment. Simulé sur 80 matchs : 24 % de victoires au niveau 0,1 contre un niveau moyen, 59 % au niveau 1, environ 4 buts par match.
- Classement de la maquette = exemple. Sur le site : meilleur tournoi de chacun, parties enregistrées dans l'historique (`docs/taches/T-activite.md`).
- Duel en direct : écran d'exemple dans la maquette. Sur le site, il passe par les salons (`src/server/salons/lucarne/`).
- Construit sur le site le 19/12 (`docs/taches/T-lucarne.md`) : les règles de `jeu.js` sont dans `src/lib/lucarne/regles.ts`, partagées par le solo et le serveur du duel.

## Son
- Musique `lucarne` : funk de tribune à 112, cuivres brefs, basse slappée, claps et grand tambour de supporters. Moteur du site (`src/components/son/musique.ts`) avec deux timbres et deux pistes en plus (clavier `cuivre`, basse `slap`, `claps`, `tambour`), validée par le PO et ajoutée au moteur le 19/12. Volume mesuré hors ligne : -43 dB RMS, sous les musiques du site (-41 dB).
- Effets synthétisés (frappe, tête, poteau, sifflet, but, un son par pouvoir), aucun fichier son.

## Fichiers
`maquette/index.html` (écrans, commandes), `ui.js` (boucle, caméra, écrans, entrées), `jeu.js` (règles, physique, pouvoirs, ordinateur), `rendu3d.js` (figurines en WebGL : grosse tête, jambes qui pivotent, regard), `reglages-figurines.js` (proportions par figurine), `decor.js` (stade de quartier la nuit), `son.js` (musique et effets).
