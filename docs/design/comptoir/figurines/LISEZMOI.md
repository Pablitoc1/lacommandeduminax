# Ajouter un personnage à la bande

Le PO dit qui c'est et ce qui le résume. Un assistant fait le reste, depuis `docs/design/comptoir/figurines/`, après `npm ci` (macOS, pour la carte graphique).

1. **Créer** : `node figurine.mjs nouveau pirate "Pirate"`, avec le **rôle** du personnage, jamais son prénom (aucun prénom dans le dépôt). Le personnage est ajouté à `bande.json`, son fichier `pirate.glsl` part du modèle, et un aperçu sort sous quatre angles en quelques secondes.
2. **Régler** en haut de `pirate.glsl` : taille, carrure, cheveux, barbe, lunettes, couleurs.
3. **Le rendre unique** : lui ajouter un objet, une coiffe ou un costume. Les neuf autres fichiers servent d'exemples (casque, couronne, chapeau, capuche, sac, bouclier…).
4. **Regarder** : `node figurine.mjs apercu pirate`, autant de fois que nécessaire. Montrer l'aperçu au PO.
5. **Calculer** : `node figurine.mjs calculer pirate`, quelques minutes. Les trois images sont écrites dans `images/` et la page `bande.html` se met à jour.

Si la tête est mal cadrée dans son rond, changer `tete` dans `bande.json` : gauche, haut et côté du carré, pour une image de 600 de large.

## Règles
- Un trait de caractère et un objet suffisent. Le visage reste humain et sympathique, même dans un costume.
- Couleur de peau et coiffure fidèles à la personne. Jamais de caricature d'une origine.
- Un compagnon (comme celui du randonneur) va dans le fichier de la personne qu'il accompagne, avec `"avec"` dans `bande.json`.
- C'est le PO qui valide chaque personnage.

## Le logo
Dans l'en-tête du site, la tête qui tourne est le vrai modèle 3D, dessiné en direct par le navigateur. `node cuire.mjs pirate` transforme la tête sculptée en modèle léger (`public/bande/pirate.tete`, 50 à 105 Ko). Sans nom, il refait toute la bande. Les autres têtes n'ont pas à être recalculées.

- Dans le fichier du personnage, `//@tete` et `//@corps` délimitent ce qui appartient à la tête.
- Dans `bande.json`, `boule` règle sa hauteur, sa profondeur et son échelle. `precision` (0.0085 sans rien) règle le détail : plus petit, plus fin et plus lourd.
- Le dessin en direct est dans `src/components/site/tetes3d.ts`, sans bibliothèque.

## La figurine de l'accueil
Sur l'affiche de l'accueil, un membre de la bande en entier, en vrai modèle 3D, lâche sa phrase culte ; un toucher fait parler le suivant.

- Les phrases sont dans `src/components/accueil/phrases.json` : un membre (son id dans `bande.json`) et sa phrase. Ajouter une ligne suffit, si le membre a son modèle.
- `node cuire-corps.mjs <id>` fabrique le modèle du personnage entier (`public/bande/corps/<id>.corps`, 65 à 80 Ko). Sans nom, il fait tous les membres qui ont une phrase. Compter une minute sur un Mac, 3 à 6 minutes sans carte graphique (session cloud : `CHEMIN_CHROMIUM=/opt/pw-browsers/chromium`).
- Le script met aussi à jour `src/components/accueil/corps.json` : les navigateurs rechargent alors le nouveau modèle au lieu de garder l'ancien.
- Le poids compte : l'accueil a droit à 400 Ko en tout, logo et modèle compris (`docs/qualite/budgets.md`). Si un modèle dépasse 80 Ko, monter `TOLERANCE` dans le script.

## Les portraits de la Tierlist
Dans la Tierlist, chaque membre est un portrait rond, net sur écran Retina, dont la tête, la couronne, le chat ou les oreilles dépassent par le haut (choix du PO, 17/12). `node portraits.mjs` les fabrique depuis `images/<id>.webp` en trois tailles (`public/bande/portraits/<id>-128|256|512.webp`), en quelques secondes. Si un portrait est mal cadré, changer sa ligne dans `CADRES` en haut du script : centre et largeur de la tête seule, et ce qui peut dépasser par le haut. Un nouveau membre a besoin de sa ligne. Le rond derrière est dessiné par le site (`img.tl-tete`, `src/styles/tierlist.css`), aux mêmes mesures.

## Dans le site
Le prénom affiché n'est jamais dans le dépôt : sur le serveur, la variable `BANDE_PRENOMS` relie chaque rôle à son prénom (`src/lib/bande.ts`). Après un nouveau personnage, le PO ajoute `pirate=Prénom` à cette variable (`sudo minax-secret preprod BANDE_PRENOMS`, puis `production`).

La liste des personnages se lit dans `bande.json`, elle n'est jamais écrite en dur dans un écran. Les images suivent toujours les mêmes noms : `<id>.webp` en entier, `tete-<id>.webp` pour le rond, `tour-<id>.webp` pour la rotation (24 vues, 6 colonnes sur 4 lignes). Une personne sans figurine garde son initiale : un nouveau membre peut donc s'inscrire avant que la sienne existe.

`sonnette.glsl` et `vierge.glsl` ne sont pas des membres : la sonnette du comptoir et une silhouette blanche.
