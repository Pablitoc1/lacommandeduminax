---
responsable: claude (testeur)
statut: fini
dépend de: —
branche: claude/project-thread-5whki3
pr: 
---
# Test Playwright renforcé de l'accueil

Fichiers : tests/navigateur/accueil.spec.ts

Fini quand : le test navigateur couvre l'accueil actuel (« Le comptoir ») à 390 px et sur ordinateur, sur une branche claude/….

Réattribuée au testeur le 16/12 (la version locale de Codex n'est pas reprise). Décision du 16/12 : `docs/decisions/validees/2026-12-16-claude-reprend-tous-les-roles.md`.

Fait le 16/12 : visiteur (une seule action rouge, boutons pleine largeur au téléphone et à largeur de lecture sur ordinateur, liens vers l'inscription et la connexion) et membre (salut, édition ou son absence, menu selon l'écran, lien vers les éditions passées), dans `tests/navigateur/accueil.spec.ts`, au téléphone et sur ordinateur.
