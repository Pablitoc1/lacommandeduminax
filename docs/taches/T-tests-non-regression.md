---
responsable: claude (testeur)
statut: fini
dépend de: —
branche: claude/project-thread-b1fkim
pr:
---
# Tests automatiques de non-régression pour tous les scénarios

Fichiers : `tests/navigateur/`, `playwright.config.ts`, `.github/workflows/verifier.yml`, `.github/workflows/preprod.yml`, `docs/qualite/tests-automatiques.md`

Fini quand : chaque parcours (visiteur, compte, profil, accueil, propositions, récap, nommés, vote, cérémonie, palmarès, historique, admin, erreurs réseau) a son test navigateur, les bugs récents (PR 44/48, 68, 70/71, 72) sont verrouillés, et les vérifications des fusions restent vers 2 à 3 minutes.

Demandé par le PO le 17/12 : « crée toi des tests automatique pour de la non régressions pour tous les scénarios ».
