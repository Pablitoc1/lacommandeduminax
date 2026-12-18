#!/bin/bash
# Mise en production de La Commande du Minax. À lancer UNIQUEMENT par le PO, sur son Mac :
#     bash deploy/production.sh            met en production la version qui est en préproduction
#     bash deploy/production.sh <version>  remet en production une version précédente (retour en arrière)
# ou d'un clic, avec l'app « Mise en production » (deploy/mac/), qui lance ce même script.
#
# Utilise la clé ~/.ssh/minax-production, qui n'existe que sur ce Mac et demande sa phrase secrète.
# Le serveur n'accepte de mettre en production qu'une version qui a déjà fonctionné en préproduction.
set -euo pipefail

HOTE="${MINAX_HOTE:-lacommandeduminax.com}"
CLE="$HOME/.ssh/minax-production"
[ -f "$CLE" ] || { echo "Clé de production introuvable ($CLE). Voir deploy/GUIDE-PO.md." >&2; exit 1; }

# Une seule connexion pour toute la commande : la phrase secrète n'est demandée qu'une fois,
# la clé n'est jamais confiée au trousseau ni à un agent, et la connexion se ferme à la fin.
canal="$(mktemp -u /tmp/minax-prod.XXXXXX)"
options=(-i "$CLE" -o IdentitiesOnly=yes -o IdentityAgent=none -o AddKeysToAgent=no
         -o IgnoreUnknown=UseKeychain -o UseKeychain=no -o ControlPath="$canal")
ssh "${options[@]}" -o ControlMaster=yes -o ControlPersist=no -fN "deploiement@$HOTE"
trap 'ssh "${options[@]}" -O exit "deploiement@$HOTE" 2>/dev/null || true' EXIT
serveur() { ssh "${options[@]}" "deploiement@$HOTE" "$@"; }

echo "Versions en service :"
etat="$(serveur etat)"
echo "$etat"
version="${1:-$(awk '$1=="preprod"{print $2}' <<< "$etat")}"
[[ "$version" =~ ^[0-9a-f]{40}$ ]] || { echo "Aucune version valide à mettre en production." >&2; exit 1; }
if [ "$version" = "$(awk '$1=="production"{print $2}' <<< "$etat")" ]; then
  echo "Cette version est déjà en production. Rien à faire."; exit 0
fi

echo
echo "Version à mettre en production : $version"
# Depuis le bouton du Mac (deploy/mac/), la confirmation se fait dans une fenêtre.
if [ -n "${MINAX_CONFIRMER:-}" ]; then
  if "$MINAX_CONFIRMER" "$version" "$etat"; then reponse=oui; else reponse=non; fi
else
  read -r -p "Tape « oui » pour confirmer : " reponse
fi
[ "$reponse" = "oui" ] || { echo "Annulé. Rien n'a changé."; exit 0; }

serveur "promouvoir $version"

echo
code="$(curl -s -o /dev/null -w '%{http_code}' "https://$HOTE/api/sante" || true)"
[ "$code" = "404" ] && code="$(curl -s -o /dev/null -w '%{http_code}' "https://$HOTE/" || true)"
if [ "$code" = "200" ]; then
  echo "C'est en ligne : https://$HOTE répond."
else
  echo "Attention : https://$HOTE répond avec le code $code. Préviens Claude." >&2
  exit 1
fi
