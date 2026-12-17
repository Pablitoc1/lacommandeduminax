#!/bin/bash
# À lancer par le PO, UNE fois, sur son Mac, depuis le dossier du projet :
#     cd ~/Document/minax-installation && git pull && bash deploy/sauvegarde/installer-copie-mac.sh
#
# Met en place la copie de chaque nuit de la sauvegarde du serveur sur ce Mac, dans ~/Document/minax-sauvegardes :
# 1. crée la clé ~/.ssh/minax-copie (sans phrase secrète, pour tourner seule) : elle ne peut que LIRE les sauvegardes ;
# 2. prépare le serveur avec ta clé habituelle (utilisateur debian) : deploy/sauvegarde/preparer-copie.sh ;
# 3. installe la copie automatique (launchd), puis fait une première copie et la vérifie.
# On peut le relancer sans risque. Mode d'emploi : deploy/sauvegarde/COPIE-SUR-LE-MAC.md.
set -euo pipefail

HOTE="${MINAX_HOTE:-lacommandeduminax.com}"
ADMIN="${MINAX_ADMIN:-debian}"
CLE="$HOME/.ssh/minax-copie"
OUTILS="$HOME/Library/Application Support/LaCommandeDuMinax"
NOM="com.lacommandeduminax.copie-sauvegarde"
PLIST="$HOME/Library/LaunchAgents/$NOM.plist"
JOURNAL="$HOME/Library/Logs/minax-copie-sauvegarde.log"

[ "$(uname)" = Darwin ] || { echo "Ce script s'installe sur le Mac." >&2; exit 1; }
[ -f deploy/sauvegarde/preparer-copie.sh ] || { echo "Lance ce script depuis le dossier du projet (celui qui contient deploy/)." >&2; exit 1; }
mkdir -p "$HOME/.ssh"; chmod 700 "$HOME/.ssh"

if [ ! -f "$CLE" ]; then
  echo "== Création de la clé de copie (lecture des sauvegardes seulement)"
  ssh-keygen -q -t ed25519 -N "" -C "minax-copie" -f "$CLE"
fi

echo "== Préparation du serveur"
envoi="$(mktemp -d)"; trap 'rm -rf "$envoi"' EXIT
mkdir "$envoi/sauvegarde"
cp deploy/sauvegarde/minax-copie deploy/sauvegarde/minax-sauvegarder deploy/sauvegarde/preparer-copie.sh "$envoi/sauvegarde/"
cp "$CLE.pub" "$envoi/minax-copie.pub"
COPYFILE_DISABLE=1 tar -C "$envoi" -czf - sauvegarde minax-copie.pub | ssh "$ADMIN@$HOTE" \
  'set -e; d="$(mktemp -d)"; tar -xzf - -C "$d"; sudo bash "$d/sauvegarde/preparer-copie.sh" "$d"; rm -rf "$d"'

echo "== Copie automatique sur ce Mac"
mkdir -p "$OUTILS" "$HOME/Library/LaunchAgents" "$HOME/Library/Logs"
install -m 755 deploy/sauvegarde/copier-sur-le-mac.sh "$OUTILS/copier-sur-le-mac.sh"
# Trois passages par jour (la sauvegarde du serveur se fait vers 3 h 30) ; si le Mac dort, macOS lance
# la copie à son réveil. Elle ne fait rien quand la copie du jour est déjà là.
cat > "$PLIST" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>$NOM</string>
  <key>ProgramArguments</key>
  <array><string>/bin/bash</string><string>$OUTILS/copier-sur-le-mac.sh</string></array>
  <key>StartCalendarInterval</key>
  <array>
    <dict><key>Hour</key><integer>7</integer><key>Minute</key><integer>0</integer></dict>
    <dict><key>Hour</key><integer>13</integer><key>Minute</key><integer>0</integer></dict>
    <dict><key>Hour</key><integer>20</integer><key>Minute</key><integer>0</integer></dict>
  </array>
  <key>RunAtLoad</key><true/>
  <key>ProcessType</key><string>Background</string>
  <key>StandardOutPath</key><string>$JOURNAL</string>
  <key>StandardErrorPath</key><string>$JOURNAL</string>
</dict>
</plist>
PLIST
plutil -lint "$PLIST" > /dev/null
launchctl bootout "gui/$(id -u)/$NOM" 2> /dev/null || true

echo "== Première copie"
bash "$OUTILS/copier-sur-le-mac.sh"
launchctl bootstrap "gui/$(id -u)" "$PLIST"

cat <<TXT

C'est en place. Chaque jour, la dernière sauvegarde du site arrive dans :
    $HOME/Document/minax-sauvegardes
(14 jours gardés). Pour voir où en est la copie :  cat ~/Document/minax-sauvegardes/derniere-copie.txt
Ce dossier contient les données des amis : il reste sur ce Mac, ne le partage pas.
TXT
