#!/bin/bash
# À lancer UNE fois sur le Mac du PO (on peut le relancer sans risque, par exemple pour réparer l'app) :
#     cd ~/Document/minax-installation && git pull && bash deploy/mac/installer-bouton.sh
#
# Crée l'app « Mise en production » dans ~/Applications et la met dans le Dock.
# Un clic sur l'app : mise à jour de la copie du projet, phrase secrète de la clé de production
# dans une fenêtre, confirmation de la version, puis « C'est en ligne » ou l'erreur.
# L'app ne fait rien d'autre que deploy/production.sh : la clé reste sur ce Mac, avec sa phrase secrète.
# Installer l'app ne lance pas la production.
set -euo pipefail

[ "$(uname)" = Darwin ] || { echo "Ce script s'installe sur le Mac." >&2; exit 1; }
ICI="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DEPOT="$(cd "$ICI/../.." && pwd)"
[ -f "$DEPOT/deploy/production.sh" ] || { echo "deploy/production.sh introuvable à côté de ce script." >&2; exit 1; }
case "$DEPOT" in *[\"\\\|\&]*) echo "Le chemin du projet contient un caractère non pris en charge : $DEPOT" >&2; exit 1 ;; esac

NOM="Mise en production"
APP="${MINAX_APP:-$HOME/Applications/$NOM.app}"
travail="$(mktemp -d)"; trap 'rm -rf "$travail"' EXIT

echo "== Création de l'app"
mkdir -p "$(dirname "$APP")"
# Le chemin du projet est écrit dans l'app (vérifié plus haut : sans guillemet, barre oblique inverse, « | » ni « & »).
sed "s|__DEPOT__|$DEPOT|" "$ICI/$NOM.applescript" > "$travail/app.applescript"
rm -rf "$APP"
osacompile -o "$APP" "$travail/app.applescript"
chmod +x "$ICI/bouton.sh" "$ICI/phrase-secrete.sh" "$ICI/confirmer.sh"

echo "== Icône (la sonnette)"
jeu="$travail/icone.iconset"; mkdir "$jeu"
for t in 16 32 128 256 512; do
  sips -z "$t" "$t" "$ICI/icone.png" --out "$jeu/icon_${t}x${t}.png" > /dev/null
  sips -z $((t * 2)) $((t * 2)) "$ICI/icone.png" --out "$jeu/icon_${t}x${t}@2x.png" > /dev/null
done
iconutil -c icns "$jeu" -o "$APP/Contents/Resources/applet.icns"
# Les versions récentes de macOS prennent l'icône dans Assets.car : on la retire pour garder la sonnette.
rm -f "$APP/Contents/Resources/Assets.car"
plist="$APP/Contents/Info.plist"
/usr/libexec/PlistBuddy -c "Delete :CFBundleIconName" "$plist" 2> /dev/null || true
/usr/libexec/PlistBuddy -c "Set :CFBundleIconFile applet" "$plist" 2> /dev/null \
  || /usr/libexec/PlistBuddy -c "Add :CFBundleIconFile string applet" "$plist"
/usr/libexec/PlistBuddy -c "Set :CFBundleIdentifier com.lacommandeduminax.mise-en-production" "$plist" 2> /dev/null \
  || /usr/libexec/PlistBuddy -c "Add :CFBundleIdentifier string com.lacommandeduminax.mise-en-production" "$plist"
xattr -cr "$APP" 2> /dev/null || true
codesign --force --deep --sign - "$APP" 2> /dev/null || echo "   (signature locale impossible : l'app marche quand même sur ce Mac)"
touch "$APP"

echo "== Dans le Dock"
dock="$(defaults read com.apple.dock persistent-apps 2> /dev/null || true)"
if grep -Eq "Mise( |%20)en( |%20)production\.app" <<< "$dock"; then
  echo "   déjà dans le Dock"
else
  defaults write com.apple.dock persistent-apps -array-add \
    "<dict><key>tile-data</key><dict><key>file-data</key><dict><key>_CFURLString</key><string>$APP</string><key>_CFURLStringType</key><integer>0</integer></dict></dict></dict>"
  killall Dock 2> /dev/null || true
  echo "   ajoutée à droite des apps du Dock"
fi

echo
echo "Prêt : l'app « $NOM » (la sonnette rouge) est dans le Dock et dans $(dirname "$APP")."
echo "Un clic dessus lance la mise en production, avec ta phrase secrète et une confirmation."
