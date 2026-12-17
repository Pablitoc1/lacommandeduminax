# 16/12 19 h 35 · Copie de la sauvegarde sur le Mac du PO

Qui : Claude (mise-en-ligne), fil « Sécuriser le site avant la production ».

Fait :
- Le Mac tire chaque jour la dernière sauvegarde du serveur (launchd à 7 h, 13 h, 20 h, rattrapage au réveil), la vérifie par empreintes et garde 14 jours dans `~/Document/minax-sauvegardes/`. Notification si rien n'a réussi depuis 2 jours.
- Côté serveur : utilisateur `copie` à commande forcée (`/usr/local/bin/minax-copie` : `liste`, `envoyer AAAA-MM-JJ`), groupe `minax-copie` en lecture sur `/srv/minax/sauvegardes` seulement (`/srv/minax` en 751, secrets fermés), ajouté à `AllowUsers`. `minax-sauvegarder` donne le groupe aux nouvelles sauvegardes.
- Installation en une commande depuis le Mac : `installer-copie-mac.sh` (utilise la connexion `debian` habituelle pour préparer le serveur).
- Docs : `deploy/sauvegarde/COPIE-SUR-LE-MAC.md`, RESTAURER cas 2, plan de mise en ligne, décision validée (la question « à trancher » est déplacée).

Fichiers : `deploy/sauvegarde/*`, `deploy/serveur/preparer.sh`, `deploy/RESTAURER.md`, `deploy/PLAN-MISE-EN-LIGNE.md`, `docs/etat.md`, `docs/decisions/validees/2026-12-16-copie-sauvegarde-sur-le-mac.md`, `docs/taches/T-infra-copie-sur-le-mac.md`.

Pour reprendre : rien ne tourne tant que le PO n'a pas lancé l'installation. Ensuite, lui demander `cat ~/Document/minax-sauvegardes/derniere-copie.txt`. Si le serveur est réinstallé, relancer l'installation (la clé est réinstallée par `preparer-copie.sh`, `preparer.sh` prévoit déjà `copie` dans AllowUsers).
