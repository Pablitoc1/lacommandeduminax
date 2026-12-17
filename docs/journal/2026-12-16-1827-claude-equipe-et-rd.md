# Claude reprend tous les rôles, agent R&D ajouté

Qui : Claude (chef de projet). Demande du PO du 16/12, 18 h 23.

Fait :
- `AGENTS.md` : Claude tient tous les rôles, Codex devient un outil d'exploration design ponctuel (`docs/design/explorations/`, branches `codex/…`). Propriété des fichiers mise à jour (designer, dev-front, testeur pour `tests/` entier, R&D pour `docs/idees/`). Ajout de la section « Ce qui revient toujours au PO », citée mais absente. Règle de fusion : dès que les vérifications passent, sans attendre le PO.
- `CLAUDE.md` : tableau des 9 rôles, plus de pause pour `designer` et `dev-front`, circuit sans Codex, R&D en continu.
- Nouvel agent `.claude/agents/rd.md` et dossier `docs/idees/`. Fiches `designer` et `dev-front` réactivées (pars du comptoir, branches `claude/…`).
- `docs/instructions-projet.md` et `README.md` alignés.
- Décisions : `validees/2026-12-16-claude-reprend-tous-les-roles.md` (remplace la répartition Claude/Codex et « la DA par Codex »), `validees/2026-12-16-fusion-sans-attendre-nain.md`.
- À trancher : `ceremonie-ecran-partage` (réglée par `validees/2026-12-16-ceremonie-a-distance-discord.md`) et `choix-final-de-la-da` (piste IV, dépassée par le comptoir) retirées ; la question restante devient `a-trancher/2026-12-16-da-des-awards.md`.
- Tâches : 3 abandonnées (pistes, piste IV, icônes et polices), 3 finies par Claude (accueil sans emoji, socle visuel, écrans), 3 réattribuées (inventaire de l'archive au designer, budgets de qualité et test de l'accueil au testeur), 4 « en relecture » fusionnées passées à fini (préproduction, production, sauvegardes, mémoire commune).
- `docs/etat.md` : lignes « qui fait quoi », DA des awards, prochaine étape 3.

Pour reprendre : les instructions du Projet Claude (réglages) sont à recoller depuis `docs/instructions-projet.md`. `T-da-figurines` n'est pas touchée (PR #30 en cours).
