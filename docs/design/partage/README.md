# Aperçu des liens et bouton Inviter

Maquette du 18/12 (canvas « Aperçu du lien et bouton Inviter », artifact `9b5bb383-4b75-4a3d-84c1-43e231597107`).

## L'aperçu d'un lien collé (Discord, WhatsApp, iMessage…)
- Une image 1200 × 630 en JPEG, faite par notre serveur (`src/server/apercu/rendu.tsx`), sans service externe.
- Trois images :
  - **le site** (toutes les pages sans image à elles) : le nom en Bungee, les neuf figurines sur le comptoir, un tampon rouge qui dit l'étape des Jungles (« The Jungles II · c'est ouvert », « on vote », « les gagnants »…) ;
  - **The Jungles** (`/jungles`) : l'affiche jaune, le tampon « II », l'année, les trois temps (l'étape en cours en noir), le gobelin et sa phrase ;
  - **une partie** (`/jouer/<code>`) : fond nuit, le nom du jeu, « Rejoins ma partie », le code en grand.
- Les tierlists gardent leur image actuelle.
- Rien de privé dans l'image : ni réponses, ni pseudos.
- Les figurines sont des images fixes de `src/server/apercu/images/` (ombre comprise), tirées de `docs/design/comptoir/images/`. Si une figurine change, refaire ces images.

## Inviter
- **Carte à l'accueil**, sous les jeux, sur tablette et ordinateur : « Fais venir tes potes » et un bouton Inviter (`src/components/partage/CarteInviter.tsx`). Au téléphone, elle est cachée : l'accueil doit tenir sans défiler en 390 x 664, au-dessus du menu du bas.
- **Icône dans le haut du site**, juste avant Réglages, pour tout le monde, visiteurs compris (`BoutonInviter.tsx`). C'est la seule entrée au téléphone. Les figurines de la carte sont un fond (`::after`) : une image débordante compterait dans la hauteur de la page.
- Au téléphone : la feuille de partage du téléphone (`navigator.share`), avec les applis de chacun.
- Sur ordinateur (ou si le téléphone refuse) : une fenêtre avec l'aperçu que verront les amis, le lien à copier (bouton rouge, l'action de la fenêtre) et un code à scanner (bibliothèque `uqr`, dessiné par notre serveur).

## Adresse du site dans les balises
Les balises d'aperçu demandent une adresse complète. Elle est lue dans `ORIGINE_SITE` au moment où la page est construite ; la construction de l'image Docker n'a pas ce réglage, donc les balises pointent vers `https://lacommandeduminax.com` (la préproduction montre les images de la production). La carte et l'icône Inviter, elles, lisent l'adresse au lancement : en préproduction, elles partagent l'adresse de la préproduction.
