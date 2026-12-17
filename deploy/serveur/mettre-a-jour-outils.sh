#!/bin/bash
# À lancer par le PO, sur son Mac, quand un outil du serveur a été corrigé :
#     bash deploy/serveur/mettre-a-jour-outils.sh
# Remplace sur le serveur minax-deployer et minax-secret par ceux du dossier. Ne touche ni au site, ni aux données,
# ni aux secrets, et n'arrête rien (contrairement à installer-depuis-le-mac.sh, qui redémarre Docker).
set -euo pipefail
HOTE="${MINAX_HOTE:-lacommandeduminax.com}"
ADMIN="${MINAX_ADMIN:-debian}"
DEST="${MINAX_DEST:-/usr/local/bin}"
cd "$(dirname "$0")"
for f in minax-deployer minax-secret; do bash -n "$f"; done
# Chaque outil est écrit à côté, puis mis en place d'un coup : une mise en service en cours n'est pas gênée.
COPYFILE_DISABLE=1 tar -czf - minax-deployer minax-secret | ssh "$ADMIN@$HOTE" "sudo bash -c 'set -e
  d=\$(mktemp -d); tar -xzf - --no-same-owner -C \"\$d\"
  for f in minax-deployer minax-secret; do
    install -m 755 \"\$d/\$f\" \"$DEST/.\$f.nouveau\"; mv -f \"$DEST/.\$f.nouveau\" \"$DEST/\$f\"
  done
  rm -rf \"\$d\"'"
echo "Outils du serveur à jour."
