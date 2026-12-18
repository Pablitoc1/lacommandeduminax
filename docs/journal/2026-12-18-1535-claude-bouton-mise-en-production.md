# 18/12, 15 h 35 · Claude (mise-en-ligne) · bouton « Mise en production » sur le Mac

**Fait** : une app Mac (sonnette rouge dans le Dock) qui remplace la ligne de Terminal de la mise en production. Tâche : `docs/taches/T-bouton-mise-en-production.md`.

**Fichiers** : `deploy/mac/Mise en production.applescript` (source de l'app), `deploy/mac/bouton.sh` (git pull + production.sh, résumé sur la 1re ligne : en-ligne, annule, deja, erreur), `deploy/mac/phrase-secrete.sh` (SSH_ASKPASS, fenêtre masquée, refuse toute autre question de ssh), `deploy/mac/confirmer.sh` (fenêtre sans bouton par défaut), `deploy/mac/installer-bouton.sh` (osacompile dans ~/Applications, icône depuis `icone.png`, signature locale, ajout au Dock), `deploy/production.sh` (`MINAX_CONFIRMER`), `deploy/MISE-EN-PRODUCTION.md`.

**Pour reprendre** :
- La production part toujours du Mac du PO, par le PO : l'app ne fait que lancer `deploy/production.sh` avec la clé `~/.ssh/minax-production`. La phrase secrète va de la fenêtre à ssh sans être écrite.
- Journal de chaque lancement : `~/Library/Logs/minax-production.log` (le bouton « Copier pour Claude » le copie).
- Retour en arrière à une version précise : toujours dans Terminal (`bash deploy/production.sh <version>`).
- Si l'app ou son icône se dérègle : relancer `bash deploy/mac/installer-bouton.sh` (sans risque).
