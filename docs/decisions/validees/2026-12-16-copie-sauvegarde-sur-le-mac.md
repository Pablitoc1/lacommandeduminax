---
statut: validée
date: 2026-12-16
obtenue par: claude (chef de projet)
validée par le PO: oui, le 16/12/2026 à 18 h 18
---
# Copie de sauvegarde hors serveur : sur le Mac du PO

Question : où garder une copie des sauvegardes de nuit, hors du serveur ?

Proposé : une copie chaque jour sur le Mac du PO, tirée par le Mac, gratuite et sans nouveau service (plutôt qu'OVHcloud Object Storage, qui ajoutait un compte Public Cloud et des clés).

Réponse du PO : « Go ».

Conséquences : `deploy/sauvegarde/COPIE-SUR-LE-MAC.md`. 14 jours gardés dans `~/Document/minax-sauvegardes/`. Clé de copie en lecture seule, limitée aux sauvegardes. La variante Object Storage (`deploy/sauvegarde/HORS-SERVEUR.md`) reste prête, non retenue. Remplace la question `a-trancher/2026-12-16-sauvegarde-hors-serveur.md`.
