---
responsable: claude (mise-en-ligne)
statut: fini
dépend de: —
branche: claude/serveur-menage
pr: #10
---
# Sécuriser le VPS : script et guide pas à pas

Fichiers : deploy/serveur/, deploy/GUIDE-PO.md

Fini quand : le PO peut lancer le script depuis son Mac, étape par étape.

État : serveur installé le 16/12/2026 (étapes 1 à 8), HTTPS actif sur les trois adresses, première préproduction en ligne. Reste : le PO lance `bash deploy/serveur/mettre-a-jour-outils.sh` pour que les envois en préproduction cessent d'être marqués en échec.
