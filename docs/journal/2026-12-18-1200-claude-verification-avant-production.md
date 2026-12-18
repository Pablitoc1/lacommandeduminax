# 18/12, 12 h · Claude (testeur, mise-en-ligne) · vérification avant la deuxième production

**Fait** : vérification complète demandée par le PO avant de mettre La course du rat et le reste en production. Rapport : `docs/qualite/2026-12-18-verification-avant-production.md`. Dossier : `docs/livraison/2026-12-18-deuxieme-production.md`. Corrections dans la PR 51.

**Fichiers** : `src/components/{balance,file,jeux,contrat,course-du-rat}/…` (champs rattrapés, figurine de base), `src/styles/site.css` (haut du site au téléphone), `db/importer.ts` (import aux propositions), `tests/unitaires/back/editions.test.ts`, `tests/navigateur/{aide,iphone.spec}.ts`, `.github/workflows/verifier.yml` (Safari à la demande : `workflow_dispatch` avec `navigateurs='["iphone"]'`, `navigateur_seul=true`).

**Pour reprendre** : Safari peut se lancer sur une branche avant fusion :
`gh api -X POST repos/kawnano/lacommandeduminax/actions/workflows/verifier.yml/dispatches -f ref=<branche> -f 'inputs[navigateurs]=["iphone"]' -F 'inputs[navigateur_seul]=true'`.
Après le lancement : vérifier la production et relever les lignes « attention » de l'import.
