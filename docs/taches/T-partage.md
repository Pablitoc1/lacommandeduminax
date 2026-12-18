# T-partage · Aperçu des liens et bouton Inviter

- **Responsable** : Claude (designer, dev-front, dev-back)
- **Statut** : construit (PR en cours) ; icône du haut à poser après la PR des réglages (#54)
- **Demande du PO (18/12)** : « que l'aperçu du lien partagé donne envie + un moyen simple de partager le site à tes proches/amis ».
- **Choix du PO** : le bouton Inviter à l'accueil **et** dans le haut du site (« Les deux »).

## Fait
- Images d'aperçu : site, The Jungles, partie (`src/server/apercu/`, `opengraph-image.tsx`), titres et descriptions (`src/app/layout.tsx`, `jungles/page.tsx`, `jouer/[code]/page.tsx`).
- Carte « Fais venir tes potes » à l'accueil et fenêtre Inviter (`src/components/partage/`, `src/styles/partage.css`).
- Tests : `tests/unitaires/apercu.test.ts`, `tests/navigateur/partage.spec.ts`.

## Reste
- Poser `<BoutonInviter />` dans `src/components/site/EnTete.tsx`, juste avant `<BoutonReglages />`, une fois la PR #54 fusionnée (convenu avec le fil des réglages). Le CSS est déjà dans `partage.css`.
