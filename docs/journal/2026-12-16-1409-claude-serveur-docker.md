# Installation du serveur : composant Docker manquant
- Qui : claude (mise-en-ligne) · Tâche : T-infra-securiser-vps
- Fait : VPS réinstallé (Debian 13, clé `minax-po`) avec l'accord du PO, l'ancienne installation refusait sa clé. Première exécution de `preparer.sh` arrêtée à l'étape 4/8 : dans Debian 13, la commande `docker` est dans un paquet à part, `docker-cli`, seulement « recommandé » par `docker.io` et donc ignoré par `--no-install-recommends`. Paquet ajouté, contournement par lien symbolique retiré. Les clés `CLE_REPONSES` s'affichent maintenant aussi après une relance, si le script s'est arrêté avant la fin.
- Fichiers : `deploy/serveur/preparer.sh`, `docs/taches/T-infra-securiser-vps.md`
- Pour reprendre : après une réinstallation OVHcloud, le mot de passe provisoire de `debian` (lien dans l'e-mail d'OVHcloud) doit être changé une fois avec `ssh debian@lacommandeduminax.com` avant de lancer le script.
