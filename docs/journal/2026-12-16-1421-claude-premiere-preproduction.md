# Serveur installé et première préproduction
- Qui : claude (mise-en-ligne) · Tâche : T-infra-securiser-vps, T-infra-compose-preprod
- Fait : serveur installé par le PO, variables `SERVEUR_HOTE` et `SERVEUR_CLE_HOTE` posées, secret `SSH_PREPROD` posé par le PO. https://preprod.lacommandeduminax.com répond (migrations appliquées, éditions 2025 et 2026 importées). L'envoi était pourtant marqué en échec : tant qu'aucune version n'est en production, l'étape `menage` de `minax-deployer` s'arrêtait en erreur après la mise en service. Corrigé et testé en local.
- Fichiers : `deploy/serveur/minax-deployer`, `deploy/serveur/mettre-a-jour-outils.sh`
- Pour reprendre : `minax-deployer` ne se met pas à jour par une fusion (voulu : la clé de GitHub ne doit pas pouvoir le changer). Le PO lance `mettre-a-jour-outils.sh` depuis son Mac. D'ici là, un envoi « en échec » juste après « version … en service » est un faux échec.
