# 18/12 17h20 · Claude · Inviter au téléphone, Safari remis au vert

Fait :
- Safari (main) échouait : sur l'accueil au téléphone, la fin de la page passait sous le menu du bas. Cause : la carte « Fais venir tes potes » allongeait l'accueil (869 px pour 664 utiles), et ses figurines débordantes comptaient dans la hauteur.
- Au téléphone (moins de 48rem), la carte est cachée ; l'accueil tient de nouveau sans défiler en 390 x 664.
- L'icône Inviter du haut s'affiche aussi pour les visiteurs (avant Réglages et Connexion), seule entrée au téléphone.
- Figurines de la carte passées en fond (`::after`).

Fichiers : src/styles/partage.css, src/components/partage/CarteInviter.tsx, src/components/site/EnTete.tsx (ligne Inviter des visiteurs), tests/navigateur/partage.spec.ts, docs/design/partage/README.md.

À savoir : vérifié en local avec un téléphone Chromium 390 x 664 (contrat, menu du bas, partage) ; le test Safari du partage au téléphone tourne seulement dans les vérifications GitHub.
