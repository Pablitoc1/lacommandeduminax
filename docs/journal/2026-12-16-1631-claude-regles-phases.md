# 8 nommés et propositions hors sujet

Qui : Claude (chef de projet). Tâche : T-test-edition-complete.

Fait :
- Le PO (16/12, 16 h 27) : 8 nommés au lieu de 5, le reste des règles des phases validé. Décision : `docs/decisions/validees/2026-12-16-details-des-phases.md` (remplace `cinq-nommes.md`).
- `NB_NOMMES = 8` partagé par la base et la simulation (`src/server/regles/nommes.ts`).
- Contrat : `PropositionsCategorieDTO`, lecture `propositionsAModerer(editionId)` (administrateur), action `retirerProposition(questionId, cle)` (administrateur, propositions et nominations ; pendant les nominations, les nommés de la catégorie sont recalculés). Jamais qui a proposé quoi.
- Admin : section « Propositions » (une ligne par catégorie, dépliée au toucher, croix pour retirer avec confirmation).
- Diaporama : les nommés passent sur deux lignes au-delà de 5.

Fichiers : voir la tâche.

À savoir : les tests locaux avec une base de développement remplie échouent sur « jamais l'administrateur » ; utiliser une base vide (`minax_test`) comme la CI.
