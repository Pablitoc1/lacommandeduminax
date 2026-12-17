---
responsable: claude (sécurité, mise-en-ligne, dev-back)
statut: fait
dépend de: —
branche: claude/project-thread-etdls7
pr: 31
---
# Corrections avant la production (revue de sécurité du 16/12)

Fichiers : deploy/compose.yml, deploy/Caddyfile, src/server/fichiers/limites.ts, src/app/api/fichiers/route.ts, tests/unitaires/back/limites-fichiers.test.ts, deploy/PLAN-MISE-EN-LIGNE.md, deploy/RESTAURER.md

Fini quand : P1 (vraie adresse des visiteurs IPv6), P2 (disque protégé des envois) et P3 (restauration retestée) de `docs/securite/2026-12-16-avant-production.md` sont faits.

Fait le 16/12. Reste hors de cette tâche : copie hors serveur (décision du PO), mineurs P4 à P6.
