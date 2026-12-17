# Boutons à la même place, Tierlist avec petite figurine

Fait (17/12 au soir, PR 25, 26, 29, 30, toutes fusionnées) :
- Écran de question : classe `.ta-commande` (conflit avec le diaporama de la cérémonie, test Safari historique:45) ; barre de lecture au-dessus de la barre du bas (`--haut-commande` mesuré par Questionnaire, test Safari propositions:67) ; barre compacte sur écrans courts.
- Boutons et avancement fixes d'une question à l'autre : `main.page` en `grid-template-rows:1fr` au téléphone (jungles.css est dans `@layer components`, l'utilitaire Tailwind `content-start` gagnerait sur `align-content`), place de l'assiette gardée sur ordinateur, segments de largeur fixe.
- Tierlist : `Presentateur.tsx` (petite figurine contre la carte, bulle « S ? Respect. »), `Spectateurs.tsx` et son style supprimés.

Fichiers : `src/components/jungles/Questionnaire.tsx`, `src/components/jungles/vol.ts`, `src/components/jungles/Animateur.tsx`, `src/styles/jungles.css`, `src/components/tierlist/Jeu.tsx`, `src/components/tierlist/Presentateur.tsx`, `src/styles/tierlist-jeu.css`.

À savoir : les échecs Safari restants sur main (iphone.spec:80 sur l'accueil, navigation.spec:33 sur /tierlist, contrat:28, admin:20, accueil:153) sont apparus avec la PR 28 (contrat) ou avant, pas avec ces PR. Pour tester la Tierlist en local : `pg_ctlcluster 16 main start`, puis `DONNEES=base` (voir `.env.exemple`).
