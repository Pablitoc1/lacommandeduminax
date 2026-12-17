---
responsable: claude (mise-en-ligne)
statut: fini côté code ; reste l'installation par le PO
dépend de: T-infra-sauvegardes
branche: claude/project-thread-etdls7
pr: à venir
---
# Copie de la sauvegarde de nuit sur le Mac du PO

Décision : `docs/decisions/validees/2026-12-16-copie-sauvegarde-sur-le-mac.md`.

Fichiers : `deploy/sauvegarde/` (minax-copie, preparer-copie.sh, copier-sur-le-mac.sh, installer-copie-mac.sh, COPIE-SUR-LE-MAC.md, minax-sauvegarder), `deploy/serveur/preparer.sh`, `deploy/RESTAURER.md`, `deploy/PLAN-MISE-EN-LIGNE.md`.

Fini quand : une copie arrive vérifiée sur le Mac et que `derniere-copie.txt` dit « ok ».

État au 16/12 : tout testé en local (serveur SSH de test) : préparation du serveur, refus de toute autre commande que lister et envoyer, copie vérifiée, relance sans double copie, 14 jours gardés, copie abîmée rejetée, serveur injoignable signalé. launchd et la notification ne se testent que sur un Mac. Reste : le PO lance `bash deploy/sauvegarde/installer-copie-mac.sh` une fois, puis on lit `derniere-copie.txt`.
