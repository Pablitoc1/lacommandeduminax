---
responsable: claude (dev-back)
statut: fini
dépend de: T-memoire-commune
branche: claude/project-thread-a3jjch
pr: https://github.com/kawnano/lacommandeduminax-archive/pull/9
---
# Contrat front/back et données simulées (B0)

Fichiers : src/lib/types.ts, src/server/simulation/, src/server/lecture/, src/server/actions/

Fini quand : Codex peut coder les écrans sur des données simulées reprises de l'archive (questions.json, lastyear.json).

Porte P2 du plan : les écrans de Codex attendent ce contrat.

## Fait (16/12)
Contrat par phases (décision du PO du 16/12), lectures et actions sur une simulation en mémoire, règles de calcul réelles (nommés, classement, phases). Guide pour Codex : `docs/architecture/contrat-et-simulation.md`.
