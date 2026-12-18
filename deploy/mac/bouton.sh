#!/bin/bash
# Lancé par l'app « Mise en production » du Mac du PO (installée par installer-bouton.sh).
# Fait la même chose que « git pull && bash deploy/production.sh » dans Terminal, avec des fenêtres :
# la phrase secrète (phrase-secrete.sh) et la confirmation (confirmer.sh).
#
# S'arrête toujours sans erreur. Sa sortie, lue par l'app :
#   ligne 1  en-ligne | annule | deja | erreur
#   la suite le message à afficher
# Le déroulé complet est dans ~/Library/Logs/minax-production.log (à copier à Claude en cas de souci).
#
# Tout est dans une fonction appelée à la dernière ligne : bash lit ce fichier en entier avant de le
# lancer, donc le « git pull » peut le mettre à jour sans troubler la mise en production en cours.

principal() {
  set -uo pipefail
  export PATH="/usr/bin:/bin:/usr/sbin:/sbin:/opt/homebrew/bin:/usr/local/bin"
  local ici depot journal code
  ici="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
  depot="$(cd "$ici/../.." && pwd)"
  journal="${MINAX_JOURNAL:-$HOME/Library/Logs/minax-production.log}"
  mkdir -p "$(dirname "$journal")"
  echo "Mise en production du $(date '+%d/%m/%Y à %H:%M:%S')" > "$journal"

  # 1. La copie du projet à jour : les scripts de mise en production viennent de main.
  echo "== git pull" >> "$journal"
  if ! git -C "$depot" pull --ff-only >> "$journal" 2>&1; then
    echo "erreur"
    echo "La copie du projet sur le Mac n'a pas pu se mettre à jour. Rien n'a changé sur le site."
    return
  fi

  # 2. La mise en production, avec la phrase secrète et la confirmation dans des fenêtres.
  # La phrase secrète passe directement de la fenêtre à ssh : elle n'est jamais écrite ni gardée.
  chmod +x "$ici/phrase-secrete.sh" "$ici/confirmer.sh" 2>/dev/null || true
  echo "== production.sh" >> "$journal"
  SSH_ASKPASS="$ici/phrase-secrete.sh" SSH_ASKPASS_REQUIRE=force DISPLAY="${DISPLAY:-:0}" \
    MINAX_CONFIRMER="$ici/confirmer.sh" \
    bash "$depot/deploy/production.sh" < /dev/null >> "$journal" 2>&1
  code=$?
  echo "== fin (code $code)" >> "$journal"

  # 3. Le résumé pour la fenêtre de fin.
  local version attention
  version="$(awk '/^Version à mettre en production : /{print substr($NF, 1, 8)}' "$journal" | tail -n 1)"
  # Lignes « attention » de l'import des éditions (questions déjà répondues gardées, etc.).
  attention="$(grep -i '^ *attention :' "$journal" | sed 's/^ *//' || true)"

  if [ "$code" -eq 0 ] && grep -q "^C'est en ligne" "$journal"; then
    echo "en-ligne"
    echo "https://lacommandeduminax.com répond${version:+ avec la version $version}."
    if [ -n "$attention" ]; then
      echo
      echo "À copier à Claude :"
      echo "$attention"
    fi
  elif grep -q "^Annulé. Rien n'a changé." "$journal" || grep -q "MINAX_ANNULE" "$journal"; then
    echo "annule"
    echo "Rien n'a changé."
  elif grep -q "déjà en production" "$journal"; then
    echo "deja"
    echo "La version de la préproduction est déjà en ligne. Rien à faire."
  else
    echo "erreur"
    if grep -q "Clé de production introuvable" "$journal"; then
      echo "La clé de production n'est pas sur ce Mac (~/.ssh/minax-production). Rien n'a changé."
    elif grep -q "Host key verification failed" "$journal"; then
      echo "Le serveur n'a pas été reconnu. Rien n'a changé : préviens Claude."
    elif grep -q "Permission denied" "$journal"; then
      echo "La phrase secrète n'a pas été acceptée. Rien n'a changé : tu peux réessayer."
    elif grep -q "^Attention : https" "$journal"; then
      echo "La nouvelle version est installée, mais le site ne répond pas comme prévu. Préviens Claude."
    else
      echo "La mise en production s'est arrêtée. Préviens Claude."
    fi
    echo
    grep -E 'ERREUR|Attention|rror' "$journal" | tail -n 5 || true
  fi
}

principal "$@"; exit 0
