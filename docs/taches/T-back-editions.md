---
responsable: claude (dev-back)
statut: fini
dépend de: T-back-base-acces
branche: claude/project-thread-a3jjch
pr: https://github.com/kawnano/lacommandeduminax-archive/pull/12
---
# Éditions, thèmes, questions, import 2025 et 2026 (B3)

Fichiers : db/schema/awards.ts, db/editions/, db/scripts/

Fini quand : l'édition 2025 (lastyear.json) et les questions 2026 (questions.json) sont importées.

Nom validé : The Jungles.

## Fait (16/12)
Tables thème, question, suggestion, résultat et catalogue `oeuvre` (fiches écrites par l'équipe et textes libres seulement), fichiers `db/editions/2025-the-jungles.json` (archive, 27 questions, résultats) et `2026-the-jungles.json` (37 questions, classées selon la recommandation des détails des phases), import `npm run db:importer` rejouable et protégé une fois l'édition ouverte, lectures en base (édition en cours, succès, historique, palmarès de l'archive). La simulation lit les mêmes fichiers.
