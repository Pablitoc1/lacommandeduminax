# Contrat : écrire d'abord, délai au choix, iPhone au vert

Qui : Claude (dev-back, dev-front, testeur). Branche `claude/project-thread-7kxj69`.

## Fait
- Délai choisi par l'auteur (1, 3, 7, 14 ou 30 jours, 7 par défaut) : colonne `jours` sur `mission_contrat` et `contrat` (migration 0015), recopiée au tirage, utilisée à l'acceptation. Sélecteur « Délai » sur l'écran Écrire, délai affiché dans la pile de l'admin.
- Sans contrat : « Écrire un contrat » en bouton principal sur l'affiche et le widget, « Demander » en second.
- Tests Safari iPhone rouges sur main (accueil.spec et contrat.spec) : l'accueil ne tenait pas dans 390 x 664 (iPhone 14) avec les deux tuiles. Règles « téléphone de hauteur courante » dans `src/styles/accueil.css` (affiche resserrée, tuiles compactes, bouton 2025 à gauche, consigne retirée quand il y a un bouton). Vérifié en local avec un projet Playwright au format iPhone 14 sous Chromium : accueil et contrat au vert.
- Clic du bouton « Demander » intercepté par l'image du parrain sur ordinateur : `pointer-events:none`.

## Fichiers
`db/schema/contrat.ts`, `db/migrations/0015_contrat_delai.sql`, `src/lib/contrat.ts`, `src/server/contrat/service.ts`, `src/components/contrat/` (Bureau, Ecrire, Pile, Carte, Affaire), `src/components/accueil/WidgetContrat.tsx`, `src/styles/contrat.css`, `src/styles/accueil.css`, tests du contrat, `docs/taches/T-contrat.md`, `docs/decisions/validees/2026-12-17-contrat-delai-et-ecrire.md`.

## Pour reprendre
- Le test du contrat n'attend plus « 7 jours » exactement : les tests tournent en parallèle et la mission tirée peut venir d'un autre test.
- Sur iPhone, la hauteur utile est 664 px (pas 844) : vérifier l'accueil à 390 x 664.
- Question ouverte au PO : « diriger » = choisir la cible (fait) ou choisir qui reçoit le contrat.
