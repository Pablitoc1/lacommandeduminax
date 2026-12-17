---
responsable: claude (testeur)
statut: fait
dépend de: T-back-base-acces
branche: claude/project-thread-etdls7
pr: 31
---
# Tests d'accès et de secret

Fichiers : tests/unitaires/, tests/acces/, docs/qualite/

Fini quand : réponse d'un autre, résultats avant clôture, organisateur, compte désactivé : tous testés.

Fait le 16/12 : `tests/unitaires/acces/qui-voit-quoi.test.ts` (18 tests, vraie base, par les actions, lectures et routes) : visiteur, hors communauté, désactivé, membre, organisateur, administrateur ; réponses et votes illisibles pour les autres (API et base) ; aucun résultat avant la cérémonie ; compte désactivé pendant le vote.
