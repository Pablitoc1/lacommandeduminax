# 18/12 16h50 · Claude · Inviter dans le carrousel des jeux

Fait :
- Le PO trouvait l'accueil bizarre sur ordinateur : le bloc « Fais venir tes potes » sous les jeux faisait défiler la page (158 px en 1280 x 720) et paraissait vide.
- Le bloc est retiré. À la place, une carte Inviter au format des jeux, dans le carrousel, juste avant « Tous les jeux » (téléphone compris). Elle ouvre le même partage.
- `RangeeJeux` reçoit `avant` (une carte de plus) ; `Inviter` transmet les attributs `data-*` à son bouton.

Fichiers : src/components/partage/CarteInviter.tsx, src/components/partage/Inviter.tsx, src/components/jeux/CarteJeu.tsx, src/app/(site)/page.tsx, src/styles/partage.css, tests/navigateur/partage.spec.ts, docs/design/partage/README.md.

À savoir : l'accueil tient sans défiler en 1280 x 720 et en 390 x 664 (tests partage, accueil, contrat, iphone en local).
