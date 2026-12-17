#!/bin/bash
# Prépare le serveur pour la copie des sauvegardes sur le Mac du PO. Lancé en administrateur par
# deploy/sauvegarde/installer-copie-mac.sh (depuis le Mac), avec le dossier envoyé en argument :
#     sudo bash preparer-copie.sh <dossier>      (<dossier>/sauvegarde/… et <dossier>/minax-copie.pub)
# Crée l'utilisateur « copie », qui ne peut lancer que minax-copie (lecture des sauvegardes), avec la seule
# clé du Mac. On peut le relancer sans risque.
set -euo pipefail

SOURCE="$1"
RACINE="${MINAX_RACINE:-/srv/minax}"
CLE="$SOURCE/minax-copie.pub"
[ "$(id -u)" = 0 ] || { echo "à lancer en administrateur" >&2; exit 1; }
grep -qE '^ssh-ed25519 [A-Za-z0-9+/=]+( |$)' "$CLE" || { echo "clé publique invalide" >&2; exit 1; }

echo "-- utilisateur « copie » (lecture des sauvegardes seulement)"
getent group minax-copie > /dev/null || groupadd --system minax-copie
id copie > /dev/null 2>&1 || useradd --system --create-home --home-dir /home/copie --shell /bin/sh --gid minax-copie copie
passwd -l copie > /dev/null
install -d -o root -g root -m 755 /home/copie/.ssh
echo "restrict,command=\"/usr/local/bin/minax-copie\" $(head -n 1 "$CLE")" > /home/copie/.ssh/authorized_keys
chown root:root /home/copie/.ssh/authorized_keys
chmod 644 /home/copie/.ssh/authorized_keys

echo "-- outils"
install -o root -g root -m 755 "$SOURCE/sauvegarde/minax-copie" /usr/local/bin/minax-copie
# minax-sauvegarder rend chaque nouvelle sauvegarde lisible par le groupe minax-copie.
install -o root -g root -m 755 "$SOURCE/sauvegarde/minax-sauvegarder" /usr/local/bin/minax-sauvegarder

echo "-- droits sur les sauvegardes"
# /srv/minax : on peut le traverser sans le lister ; ses sous-dossiers gardent leurs propres droits.
chmod 751 "$RACINE"
install -d -o root -g minax-copie -m 750 "$RACINE/sauvegardes"
for d in "$RACINE"/sauvegardes/20[0-9][0-9]-[0-9][0-9]-[0-9][0-9]; do
  [ -d "$d" ] || continue
  chgrp -R minax-copie "$d"
  chmod -R g+rX,g-w,o-rwx "$d"
done

echo "-- connexion SSH"
CONF=/etc/ssh/sshd_config.d/10-minax.conf
if [ -f "$CONF" ] && ! grep -qE '^AllowUsers .*\bcopie\b' "$CONF"; then
  cp "$CONF" "$CONF.avant-copie"
  sed -i -E 's/^(AllowUsers .*)$/\1 copie/' "$CONF"
  if sshd -t; then
    rm -f "$CONF.avant-copie"
    systemctl reload ssh
  else
    mv "$CONF.avant-copie" "$CONF"
    echo "configuration SSH invalide : rien n'est changé" >&2
    exit 1
  fi
fi

if ! compgen -G "$RACINE/sauvegardes/20[0-9][0-9]-[0-9][0-9]-[0-9][0-9]" > /dev/null; then
  echo "-- aucune sauvegarde encore : on en fait une maintenant"
  /usr/local/bin/minax-sauvegarder
fi
echo "Serveur prêt pour la copie sur le Mac."
