#!/bin/bash
# À lancer par le PO, sur son Mac, depuis le dossier du projet :
#     bash deploy/serveur/installer-depuis-le-mac.sh
#
# 1. crée (si besoin) les deux clés de déploiement sur le Mac :
#      ~/.ssh/minax-preprod     sans phrase secrète : elle ira dans les secrets GitHub (préproduction seulement) ;
#      ~/.ssh/minax-production  AVEC une phrase secrète : elle ne quitte jamais ce Mac ;
# 2. envoie le dossier deploy/ et les deux clés PUBLIQUES au serveur ;
# 3. lance la préparation du serveur (deploy/serveur/preparer.sh) avec ta clé habituelle (utilisateur debian).
# On peut le relancer sans risque.
set -euo pipefail

HOTE="${MINAX_HOTE:-lacommandeduminax.com}"
ADMIN="${MINAX_ADMIN:-debian}"
CLE_PREPROD="$HOME/.ssh/minax-preprod"
CLE_PRODUCTION="$HOME/.ssh/minax-production"

[ -f deploy/serveur/preparer.sh ] || { echo "Lance ce script depuis le dossier du projet (celui qui contient deploy/)." >&2; exit 1; }
mkdir -p "$HOME/.ssh"; chmod 700 "$HOME/.ssh"

if [ ! -f "$CLE_PREPROD" ]; then
  echo "== Création de la clé de préproduction (sans phrase secrète)"
  ssh-keygen -q -t ed25519 -N "" -C "minax-preprod" -f "$CLE_PREPROD"
fi
if [ ! -f "$CLE_PRODUCTION" ]; then
  echo "== Création de la clé de PRODUCTION"
  echo "   Choisis une phrase secrète et garde-la dans ton gestionnaire de mots de passe."
  echo "   Elle sera demandée à chaque mise en production : c'est ce qui empêche quiconque d'autre de la lancer."
  ssh-keygen -q -t ed25519 -C "minax-production" -f "$CLE_PRODUCTION"
fi
if ssh-keygen -y -P "" -f "$CLE_PRODUCTION" > /dev/null 2>&1; then
  echo "La clé de production n'a pas de phrase secrète. Ajoute-en une avec :" >&2
  echo "    ssh-keygen -p -f $CLE_PRODUCTION" >&2
  exit 1
fi

envoi="$(mktemp -d)"; trap 'rm -rf "$envoi"' EXIT
cp -R deploy "$envoi/deploy"
mkdir "$envoi/cles"
cp "$CLE_PREPROD.pub" "$envoi/cles/minax-preprod.pub"
cp "$CLE_PRODUCTION.pub" "$envoi/cles/minax-production.pub"

echo "== Envoi au serveur et préparation (quelques minutes)"
tar -C "$envoi" -czf - deploy cles | ssh "$ADMIN@$HOTE" \
  'set -e; d="$(mktemp -d)"; tar -xzf - -C "$d"; sudo bash "$d/deploy/serveur/preparer.sh" "$d"; rm -rf "$d"'

cat <<TXT

== Dernière étape, dans GitHub (une seule fois)
1. Recopie les deux variables affichées ci-dessus (SERVEUR_HOTE et SERVEUR_CLE_HOTE) :
   dépôt > Settings > Secrets and variables > Actions > onglet Variables > New repository variable.
2. Crée le secret de préproduction : onglet Secrets > New repository secret,
   nom SSH_PREPROD, valeur : la clé copiée par cette commande (colle-la avec Cmd+V) :
       pbcopy < $CLE_PREPROD
3. Ensuite, tu peux effacer la copie de cette clé sur ton Mac (GitHub la garde) :
       rm $CLE_PREPROD
   Ne touche pas à $CLE_PRODUCTION : c'est la clé de mise en production.
TXT
