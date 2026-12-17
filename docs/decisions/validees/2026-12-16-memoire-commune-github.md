---
statut: validée
date: 2026-12-16
obtenue par: claude
validée par le PO: oui (réponse au point stratégique, 16/12 à 12 h 39, heure de Paris : « pour le reste ok »)
remplace: docs/journal.md et docs/decisions.md, désormais figés
---
# Mémoire commune dans GitHub

Décision : GitHub est la mémoire commune : AGENTS.md (règlement commun, importé par CLAUDE.md), docs/etat.md tenu par Claude, un fichier par décision (docs/decisions/), par tâche (docs/taches/) et par entrée de journal (docs/journal/). Une PR brouillon réserve les fichiers d'une tâche. Chaque assistant lit la mémoire en début de session et signale toute contradiction avant de continuer le point concerné.

Pourquoi : Passer de Claude à Codex sans rien raconter, sans conflits Git sur les fichiers de suivi.

Alternatives écartées : Issues GitHub pour les tâches (invisibles dans les fichiers que Codex lit) ; un journal unique (trois conflits constatés le 16/12).
