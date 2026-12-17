# Le logo : le vrai modèle 3D à la place des images

Qui : Claude (DA et interface). Tâche : T-da-logo-bande.

Pourquoi : le PO a vu le logo flou sur Safari et veut garder le modèle 3D, pas une suite d'images.

Fait :
- `cuire.mjs` transforme chaque tête sculptée en modèle 3D léger : forme, couleurs, brillance, et lumière reçue (ombres comprises).
- `tetes3d.ts` le dessine en direct à la taille exacte de l'écran, sans bibliothèque ni service externe.
- Les anciennes images et `logo.mjs` sont retirés.

Poids :
- Une tête pèse 49 à 105 Ko. La page d'accueil fait 278 Ko jusqu'au calme, sous le plafond de 300 Ko.
- La première tête reste 1,2 seconde de face, puis les suivantes se chargent une par une pendant la rotation. Un tour complet fait environ 680 Ko, gardés ensuite par le navigateur. Le test de poids ne compte que la première.

À savoir :
- Toujours rien du logo dans le HTML du serveur : la sonnette d'abord, la 3D une fois la page finie.
- Sans 3D sur l'appareil, la sonnette reste. Mouvements réduits : une tête de face, immobile.
- Vérifié sur Mac dans Chromium et WebKit : 60 images par seconde. Pas encore vérifié sur un vrai iPhone.
