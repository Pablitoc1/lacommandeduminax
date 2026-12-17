---
responsable: claude (testeur)
statut: fini
dépend de: —
branche: claude/project-thread-5whki3
pr: 37
---
# Budgets de qualité visuelle

Fichiers : docs/qualite/budgets.md, tests/navigateur/budgets.spec.ts, tests/navigateur/iphone.spec.ts

Fini quand : poids (moins de 300 Ko au premier écran), contrastes, cibles tactiles (44 px), mouvements.

Réattribuée au testeur le 16/12. Décision du 16/12 : `docs/decisions/validees/2026-12-16-claude-reprend-tous-les-roles.md`.

Fait le 16/12 : budgets de poids et de vitesse fixés et testés à chaque PR, tests de confort iPhone (cibles, champs, menu du bas, mouvements réduits), contrastes des réglages vérifiés. Rapport : `docs/qualite/2026-12-16-iphone-et-poids.md`. Plafond bloquant de 300 Ko depuis le retrait du logo (PR 36) ; le logo doit revenir allégé.
