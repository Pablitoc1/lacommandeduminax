---
responsable: claude (dev-back)
statut: fini
dépend de: T-back-contrat
branche: claude/project-thread-a3jjch
pr: https://github.com/kawnano/lacommandeduminax-archive/pull/9
---
# Base commune et règles d'accès (B1)

Fichiers : db/schema/commun.ts, db/migrations/, src/server/acces.ts, src/server/db.ts

Fini quand : les migrations s'appliquent sur une base vide et les tests d'accès passent.

## Fait (16/12)
Schéma commun (comptes, communauté unique, membres, sessions, passkeys, réinitialisations, fichiers) et table `edition` avec ses phases, migration `0000_base_commune`, `db:seed` (5 comptes de test, refusé en production), règles d'accès testées sur une vraie base. Reste pour mise-en-ligne : les deux rôles de base (`minax_app` sans droit sur la structure, `minax_migrations`).
