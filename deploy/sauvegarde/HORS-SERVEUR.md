# Copie des sauvegardes hors du serveur

*Agent mise-en-ligne. **Non retenu** : le 16/12, le PO a choisi la copie sur son Mac (`deploy/sauvegarde/COPIE-SUR-LE-MAC.md`), gratuite et sans nouveau service. Cette variante reste prête si on veut un jour une copie qui ne dépend pas du Mac. Rien n'a été créé chez OVHcloud.*

## Le principe
Chaque nuit, après la sauvegarde, `minax-sauvegarder` copie le dossier du jour vers un stockage OVHcloud **en France** (Object Storage, compatible S3), donc dans un autre pays et un autre centre de données que le serveur. Les copies sont **chiffrées sur le serveur avant de partir** (rclone, mode `crypt`) : OVHcloud ne peut pas les lire. Elles sont gardées 30 jours.

La copie ne se fait que si le fichier `/srv/minax/secrets/hors-serveur.conf` existe. Sans lui, rien ne part.

Coût attendu : quelques centimes par mois (quelques gigaoctets, sans frais de sortie).

## Ce que le PO fera, une fois d'accord
1. Dans l'espace client OVHcloud : Public Cloud → créer un projet → Object Storage → créer un conteneur S3 « Standard » dans une région française (Gravelines ou Strasbourg), nommé par exemple `minax-sauvegardes`.
2. Créer un utilisateur S3 avec ses clés d'accès (« access key » et « secret key »), limité à ce conteneur.
3. Sur le serveur, lancer la configuration guidée (Claude fournira la commande exacte à ce moment-là) : elle demande les deux clés et une phrase de chiffrement, sans les afficher, et écrit `/srv/minax/secrets/hors-serveur.conf`. **La phrase de chiffrement va aussi dans le gestionnaire de mots de passe** : sans elle, les copies sont illisibles.
4. Tester : `sudo minax-sauvegarder`, puis vérifier que le jour apparaît dans le conteneur.

## Forme du fichier de configuration (sans aucune valeur)
```ini
[ovh]
type = s3
provider = OVHcloud
access_key_id = …
secret_access_key = …
region = gra
endpoint = s3.gra.io.cloud.ovh.net

[hors-serveur]
type = crypt
remote = ovh:minax-sauvegardes
password = …   # chiffré par rclone
```

## Récupérer une copie (serveur perdu)
Sur le nouveau serveur, une fois `hors-serveur.conf` recréé avec les mêmes clés et la même phrase :
`sudo rclone --config /srv/minax/secrets/hors-serveur.conf copy hors-serveur:AAAA-MM-JJ /srv/minax/sauvegardes/AAAA-MM-JJ`
puis suivre `deploy/RESTAURER.md`, cas 2.
