# Copie des sauvegardes sur le Mac du PO

*Agent mise-en-ligne, 16/12/2026. Choisi par le PO le 16/12 (`docs/decisions/validees/2026-12-16-copie-sauvegarde-sur-le-mac.md`) : gratuit, sans nouveau service.*

## Le principe
Le serveur fait sa sauvegarde chaque nuit vers 3 h 30 (`minax-sauvegarder`). Le Mac vient ensuite la chercher lui-même, à 7 h, 13 h et 20 h : si le Mac dormait ou était éteint, la copie se fait à son réveil. Chaque copie est vérifiée (empreintes) avant d'être gardée. Les **14 derniers jours** restent dans `~/Document/minax-sauvegardes/`, un dossier par jour.

C'est le Mac qui tire la copie : le serveur n'a aucun accès au Mac.

## Installer (une seule fois)
Dans Terminal, sur le Mac :
```
cd ~/Document/minax-installation && git pull && bash deploy/sauvegarde/installer-copie-mac.sh
```
Le script crée la clé `~/.ssh/minax-copie`, prépare le serveur avec la connexion habituelle (`debian`), installe la copie automatique et fait une première copie. On peut le relancer sans risque.

## Vérifier que ça marche
`cat ~/Document/minax-sauvegardes/derniere-copie.txt` donne la date et le résultat du dernier passage. Si aucune copie n'a réussi depuis plus de 2 jours, le Mac affiche une notification. Le détail est dans `~/Library/Logs/minax-copie-sauvegarde.log`.

## Ce que la clé de copie peut faire
Rien d'autre que lister les sauvegardes terminées et en envoyer une. Sur le serveur, elle appartient à l'utilisateur `copie`, sans mot de passe, enfermé dans `/usr/local/bin/minax-copie` (commande forcée) : pas de terminal, pas de transfert de ports, aucune écriture. L'utilisateur `copie` lit seulement `/srv/minax/sauvegardes/` ; les secrets (`/srv/minax/secrets/`) lui restent fermés. La clé n'a pas de phrase secrète pour tourner seule : si le Mac est volé, on la retire du serveur (`sudo rm /home/copie/.ssh/authorized_keys`).

Les copies contiennent les données du site (comptes, œuvres, photos, réponses secrètes chiffrées). Elles restent sur le Mac : FileVault doit être actif (Réglages Système, Confidentialité et sécurité), et on ne met pas ce dossier dans un partage. La clé `CLE_REPONSES` n'est jamais dans les sauvegardes.

## Remettre une copie sur un nouveau serveur
Après les étapes 1 à 3 du cas 2 de `deploy/RESTAURER.md` :
```
cd ~/Document/minax-sauvegardes && COPYFILE_DISABLE=1 tar -cf - 2026-12-20 | ssh debian@lacommandeduminax.com 'sudo tar -xf - --no-same-owner -C /srv/minax/sauvegardes'
```
(remplacer la date), puis suivre la suite du cas 2. Relancer ensuite `installer-copie-mac.sh` pour rebrancher la copie sur le nouveau serveur.

## Désinstaller
`launchctl bootout gui/$(id -u)/com.lacommandeduminax.copie-sauvegarde`, puis supprimer `~/Library/LaunchAgents/com.lacommandeduminax.copie-sauvegarde.plist`.
