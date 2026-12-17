---
responsable: claude (dev-back)
statut: fini
dépend de: T-back-base-acces
branche: claude/project-thread-a3jjch
pr: https://github.com/kawnano/lacommandeduminax-archive/pull/9
---
# Point de contrôle /api/sante (B6)

Fichiers : src/app/api/sante/

Fini quand : la préproduction peut vérifier que l'application et la base répondent.

## Fait (16/12)
`GET /api/sante` : 200 `{"statut":"ok"}` si la base répond, 503 `{"statut":"erreur"}` sinon, jamais en cache. Vérifié en coupant la base.
