#!/bin/bash
# Nouvelle clé de mise à jour de la préproduction (secret GitHub SSH_PREPROD), par exemple pour un nouveau dépôt.
# À lancer par le PO, sur son Mac, depuis le dossier du projet :  bash deploy/serveur/nouvelle-cle-preprod.sh
# 1. crée ~/.ssh/minax-preprod (sans phrase secrète : elle ne peut que mettre à jour la préproduction) ;
# 2. remplace l'ancienne sur le serveur (la clé de production n'est pas touchée) ;
# 3. copie la clé dans le presse-papiers, à coller dans GitHub (Settings → Secrets → Actions → SSH_PREPROD).
set -euo pipefail
HOTE="${MINAX_HOTE:-lacommandeduminax.com}"
CLE="$HOME/.ssh/minax-preprod"
rm -f "$CLE" "$CLE.pub"
ssh-keygen -q -t ed25519 -N "" -C "minax-preprod" -f "$CLE"
scp -q "$CLE.pub" "debian@$HOTE:/tmp/minax-preprod.pub"
ssh -t "debian@$HOTE" 'sudo bash -c '\''set -e
f=/home/deploiement/.ssh/authorized_keys
{ grep -v "minax-deployer preprod" "$f" || true
  printf "restrict,command=\"/usr/local/bin/minax-deployer preprod\" %s\n" "$(cat /tmp/minax-preprod.pub)"; } > /tmp/minax-cles
cat /tmp/minax-cles > "$f"; rm -f /tmp/minax-cles /tmp/minax-preprod.pub
echo "Clé de préproduction remplacée sur le serveur."'\'''
pbcopy < "$CLE"
echo "Clé copiée : colle-la dans GitHub (secret SSH_PREPROD), puis efface-la du Mac : rm ~/.ssh/minax-preprod"
