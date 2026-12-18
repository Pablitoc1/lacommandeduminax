# 18/12 15 h 40 · Claude · Aperçu des liens et bouton Inviter

**Fait**
- Maquette (canvas) validée sur l'emplacement : le PO veut le bouton à l'accueil et dans le haut.
- Images d'aperçu 1200 × 630 en JPEG (WhatsApp ignore les aperçus trop lourds) : `src/server/apercu/rendu.tsx`, `src/app/opengraph-image.tsx`, `src/app/(site)/jungles/opengraph-image.tsx`, `src/app/(site)/jouer/[code]/opengraph-image.tsx`. Figurines fixes dans `src/server/apercu/images/`, polices de `src/server/cartes/polices/` (copiées dans la version autonome par `next.config.ts`).
- Balises : `metadataBase`, `openGraph`, `twitter` dans `src/app/layout.tsx` ; titres propres pour `/jungles` et `/jouer/<code>`.
- Carte « Fais venir tes potes » à l'accueil, fenêtre Inviter, code à scanner (`uqr`, nouvelle bibliothèque, sans service) : `src/components/partage/`, `src/styles/partage.css`, `public/partage/potes.webp`.
- Tests : `tests/unitaires/apercu.test.ts`, `tests/navigateur/partage.spec.ts` (accueil et budgets repassés en local).

**À savoir pour reprendre**
- L'icône du haut (`BoutonInviter`) est prête mais pas encore posée : à ajouter dans `EnTete.tsx` avant `<BoutonReglages />` après la fusion de la PR #54 (fil des réglages).
- Les balises pointent vers la production même en préproduction (`ORIGINE_SITE` absent à la construction de l'image) ; pour vérifier une image en préproduction, ouvrir directement `/opengraph-image`.
