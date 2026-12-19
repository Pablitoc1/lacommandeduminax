# Tests Safari (iPhone) remis au vert

**Fait** : cause de chaque échec Safari sur `main` trouvée et corrigée (PR 91). La plupart venaient de la neige du décor
de Noël, trop lourde pour le Safari des tests (sans carte graphique) : la suite principale tourne maintenant décor coupé,
et `periodes.spec.ts` teste le décor exprès. Un vrai défaut corrigé (bouton retour de « Toutes les tierlists » à 42 px),
quatre tests mis à jour (accueil du téléphone allégé, Contrat plein écran, temps passé).

**Fichiers** : `playwright.config.ts`, `src/styles/composants.css`, `tests/navigateur/{admin,iphone,periodes,propositions,temps-passe}.spec.ts`,
`docs/taches/T-tests-safari-au-vert.md`.

**Pour reprendre** :
- Safari se lance à la main sur une branche : `gh api -X POST repos/kawnano/lacommandeduminax/actions/workflows/verifier.yml/dispatches -f ref=<branche> -f 'inputs[navigateurs]=["iphone"]' -F 'inputs[navigateur_seul]=true'`.
- Les rapports Playwright de GitHub ne se téléchargent pas depuis une session cloud (hôte bloqué) : imprimer ce qu'il faut avec `console.log` dans le journal du job.
- Pour mesurer dans le Safari de GitHub : `page.addStyleTag` après chaque `goto` (un `<style>` posé par `addInitScript` sur `<html>` est retiré par React).
- Le décor coûte peut-être aussi sur un vrai téléphone ancien : non mesurable ici, à regarder sur l'iPhone du PO si besoin.
