#!/bin/bash
# Copie la dernière sauvegarde du serveur sur le Mac du PO. Lancé tout seul par macOS (launchd) plusieurs
# fois par jour, et au réveil du Mac s'il dormait à l'heure prévue ; ne fait rien si la copie du jour est déjà là.
# Installé par deploy/sauvegarde/installer-copie-mac.sh. Mode d'emploi : deploy/sauvegarde/COPIE-SUR-LE-MAC.md.
#
# Utilise la clé ~/.ssh/minax-copie, qui ne peut que lire les sauvegardes (commande forcée minax-copie).
set -uo pipefail

HOTE="${MINAX_HOTE:-lacommandeduminax.com}"
CLE="${MINAX_CLE_COPIE:-$HOME/.ssh/minax-copie}"
DEST="${MINAX_DEST_COPIE:-$HOME/Document/minax-sauvegardes}"
GARDER="${MINAX_COPIES_GARDEES:-14}"
ETAT="$DEST/derniere-copie.txt"

maintenant() { date "+%Y-%m-%d %H:%M"; }
serveur() {
  ssh -i "$CLE" -o IdentitiesOnly=yes -o IdentityAgent=none -o BatchMode=yes -o ConnectTimeout=20 \
    -o ServerAliveInterval=30 "copie@$HOTE" "$@"
}
verifier() { (cd "$1" && shasum -a 256 -c -s SHA256SUMS); }
echec() {
  echo "$(maintenant) ÉCHEC : $*" | tee "$ETAT" >&2
  # Une notification sur le Mac seulement si la dernière copie réussie a plus de 2 jours.
  local derniere
  derniere="$(ls -1d "$DEST"/20[0-9][0-9]-[0-9][0-9]-[0-9][0-9] 2>/dev/null | tail -n 1)"
  if [ -z "$derniere" ] || [ -n "$(find "$derniere" -maxdepth 0 -mtime +2 2>/dev/null)" ]; then
    command -v osascript > /dev/null && osascript -e 'display notification "La copie de la sauvegarde du site ne se fait plus. Préviens Claude." with title "La Commande du Minax"' 2>/dev/null
  fi
  exit 1
}

mkdir -p "$DEST" && chmod 700 "$DEST" || echec "dossier $DEST impossible à créer"
[ -f "$CLE" ] || echec "clé $CLE introuvable (relancer installer-copie-mac.sh)"

jour="$(serveur liste | tail -n 1)" || echec "serveur injoignable"
[[ "$jour" =~ ^20[0-9]{2}-[0-9]{2}-[0-9]{2}$ ]] || echec "aucune sauvegarde sur le serveur"

if [ -f "$DEST/$jour/SHA256SUMS" ] && verifier "$DEST/$jour"; then
  echo "$(maintenant) ok : sauvegarde du $jour déjà copiée et vérifiée" > "$ETAT"
  exit 0
fi

tmp="$DEST/.en-cours-$jour"
rm -rf "$tmp"; mkdir -p "$tmp"
serveur "envoyer $jour" | tar -xf - --no-same-owner -C "$tmp" || { rm -rf "$tmp"; echec "copie du $jour interrompue"; }
verifier "$tmp/$jour" || { rm -rf "$tmp"; echec "copie du $jour abîmée (empreintes différentes)"; }
rm -rf "${DEST:?}/$jour"
mv "$tmp/$jour" "$DEST/$jour"
rm -rf "$tmp"

# Ménage : on garde les GARDER dernières copies.
copies="$(ls -1d "$DEST"/20[0-9][0-9]-[0-9][0-9]-[0-9][0-9] 2>/dev/null | sort)"
en_trop=$(( $(printf '%s\n' "$copies" | grep -c .) - GARDER ))
if [ "$en_trop" -gt 0 ]; then
  printf '%s\n' "$copies" | head -n "$en_trop" | while read -r vieux; do rm -rf "$vieux"; done
fi

taille="$(du -sh "$DEST/$jour" | cut -f1)"
echo "$(maintenant) ok : sauvegarde du $jour copiée et vérifiée ($taille)" | tee "$ETAT"
