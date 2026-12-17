---
responsable: claude (mise-en-ligne)
statut: fini
dépend de: T-infra-securiser-vps
branche: claude/project-thread-nxb5oq
pr: #10
---
# Docker Compose, Caddy et préproduction automatique

Fichiers : deploy/compose.yml, deploy/Caddyfile, .github/workflows/preprod.yml

Fini quand : chaque fusion dans main met à jour preprod.lacommandeduminax.com.

Tranché : images par SSH (`docs/decisions/validees/2026-12-16-images-docker-par-ssh.md`).

État : écrit et testé en local ; attend que le PO lance l'installation (guide, étapes 7 et 8) pour la première préproduction réelle.

Fini le 16/12 : PR #10 fusionnée, préproduction en service et mise à jour à chaque fusion.
