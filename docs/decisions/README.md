# Décisions

Un fichier par décision, pour que Claude et Codex retrouvent tout sans conflit Git.

- `validees/` : décisions prises par le PO (ou décisions techniques internes, marquées comme telles), avec leur pourquoi.
- `a-trancher/` : questions en attente et contradictions repérées. Quand le PO tranche, le fichier est déplacé dans `validees/`, avec `statut: validée` et ses mots.
- Nom du fichier : `AAAA-MM-JJ-sujet.md`. On ne modifie pas une décision validée : on en écrit une nouvelle avec `remplace:`.
- `docs/decisions.md` (l'ancien registre unique) est figé : il reste pour l'historique.

Gabarit :

```markdown
---
statut: validée | à trancher | remplacée
date: 2026-12-16
obtenue par: claude | codex
validée par le PO: oui (message du 16/12) | non
remplace: (fichier éventuel)
---
# Titre court
Décision (ou Question) : …
Pourquoi (ou Contexte) : …
Alternatives écartées (ou Recommandation) : …
```
