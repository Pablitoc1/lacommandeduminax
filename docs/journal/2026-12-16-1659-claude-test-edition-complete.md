# Édition de test complète

Qui : Claude (chef de projet). Tâche : T-test-edition-complete.

Fait :
- Environnement local identique à la préproduction : PostgreSQL 16 de la session, migrations, import des éditions, `npm run build` puis le serveur autonome, `DONNEES=base`. Comptes de test créés par l'inscription (mot de passe), admin donné en local avec `npm run compte:admin`. Rien sur la préproduction ni sur les vrais comptes.
- Parcours joué avec Playwright (scripts hors dépôt) : 8 comptes, 37 réponses chacun, retrait d'une proposition, 8 nommés (jusqu'à 10 avec les ex æquo), vote des 15 catégories, diaporama (67 diapos), palmarès publié, image PNG.
- Corrections (front et règles), détail dans la tâche.

Fichiers : src/components/{jungles,palmares,ceremonie}, src/components/libelles.ts, src/app/(site)/page.tsx, src/app/(site)/historique/page.tsx, src/styles/site.css, src/server/auth/comptes.ts, tests/unitaires/.

À savoir :
- Limite d'inscriptions : 15 par heure et par connexion (5 bloquait une bande réunie sur le même wifi). `docs/securite/2026-12-16-comptes.md` (I2) reste valable : tant que Docker n'a pas l'IPv6, tous les visiteurs en IPv6 (4G/5G) partagent une seule adresse pour les limites. À vérifier depuis le Mac du PO avant la production.
- Ouvert pour le PO : égalités de points rangées différemment (départage aux 1res places, non expliqué à l'écran), nombre de nommés avec les ex æquo (souvent 9 ou 10 dans un petit groupe), palmarès très long au téléphone.
- Pour rejouer : base `minax_dev`, en-tête `x-forwarded-for` différent par compte pour ne pas toucher la limite d'inscriptions.
