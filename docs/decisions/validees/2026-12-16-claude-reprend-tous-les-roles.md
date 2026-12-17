---
statut: validée
date: 2026-12-16
obtenue par: claude
validée par le PO: oui (message du 16/12, 18 h 23, heure de Paris)
remplace: 2026-12-16-repartition-claude-codex.md, 2026-12-16-da-par-codex-avec-nain.md
---
# Claude reprend tous les rôles, Codex explore le design, une R&D rejoint l'équipe

Décision : Claude reprend tous les rôles décrits à l'origine dans `.claude/agents/`, designer et dev-front compris : DA et design system avec le PO, interface, tests navigateur. Codex ne sert plus qu'à explorer le design, ponctuellement, quand on en sent le besoin ; il rend ses explorations dans `docs/design/explorations/`. Un agent R&D (`.claude/agents/rd.md`) propose en continu des améliorations, jeux, pages et interactions, dans `docs/idees/`, sans construire.

Mots du PO : « Claude reprends tout avec tous les rôles et agents qu'on avait décrit à la base. Codex nous sert pour explorer des choses dans le design seulement quand on en sent le besoin. Je veux aussi que tu rajoute dans l'équipe un agent de R&D pour qu'il puisse constamment proposer des choses à améliorer des jeux pages et interactions à ajouter sur le site. »

Pourquoi : Claude tient déjà l'interface depuis les PR #17 et #20 ; une seule équipe évite les relais et les fichiers à deux propriétaires.

Suites : les tâches de Codex sont closes ou réattribuées (`docs/taches/`). La branche `codex/reprise-site` reste intacte.
