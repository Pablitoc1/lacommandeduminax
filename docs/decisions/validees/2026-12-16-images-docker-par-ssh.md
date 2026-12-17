---
statut: validée
date: 2026-12-16
obtenue par: claude
validée par le PO: non (décision technique interne, annoncée dans la tâche T-infra-compose-preprod)
remplace: docs/decisions/a-trancher/2026-12-16-images-docker-registre-ou-ssh.md
---
# Images Docker envoyées au serveur par SSH, sans registre

Décision : GitHub construit l'image du site et celle des migrations, puis les envoie au serveur par SSH avec la configuration, à chaque mise en préproduction. La production réutilise exactement l'image passée en préproduction, déjà sur le serveur.

Pourquoi : Aucune dépendance de plus (pas de registre, pas de jeton de lecture à stocker sur le serveur), et la production est garantie identique à la préproduction. Le serveur refuse tout paquet qui contiendrait d'autres images que les deux de la version.

Alternatives écartées : GitHub Container Registry (dépôt privé : il faudrait un jeton d'accès sur le serveur) ; construire sur le serveur (pas assez de mémoire).
