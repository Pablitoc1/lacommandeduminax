# Restaurer une sauvegarde

*Agent mise-en-ligne. Procédure testée le 16/12/2026 sur une copie locale du serveur : base (données et droits, y compris les droits retirés par les migrations) et fichiers revenus à l'identique. Retestée le 16/12/2026 à 18 h 50 avec les vrais scripts et la base du jour (migrations 0000 à 0005, éditions importées) : 18 tables et tous les droits identiques (`docs/securite/2026-12-16-avant-production.md`, P3).*

## Ce qui est sauvegardé
Chaque nuit, vers 3 h 30 (heure de Paris), dans `/srv/minax/sauvegardes/AAAA-MM-JJ/`, gardé 14 jours :
| Fichier | Contenu |
|---|---|
| `base-preprod.dump`, `base-production.dump` | les bases de données (format `pg_dump`) |
| `fichiers-preprod.tar.gz`, `fichiers-production.tar.gz` | photos, vidéos, affiches |
| `SHA256SUMS` | empreintes, vérifiées avant toute restauration |

**Jamais sauvegardés** : les secrets de `/srv/minax/secrets/` (mots de passe des bases, `CLE_REPONSES`). Le PO garde les deux `CLE_REPONSES` dans son gestionnaire de mots de passe.

Vérifier que la dernière sauvegarde a marché : `ssh debian@lacommandeduminax.com`, puis `sudo cat /srv/minax/etat/derniere-sauvegarde`.

## Cas 1 · Revenir en arrière sur le même serveur
Par exemple après une erreur qui a abîmé des données. **Pour la production, seul le PO le lance.**
1. `ssh debian@lacommandeduminax.com`
2. `sudo minax-restaurer` liste les sauvegardes disponibles.
3. `sudo minax-restaurer 2026-12-20 production` (ou `preprod`), puis tape le nom de l'environnement pour confirmer.

Le script vérifie les empreintes, arrête le site, recrée la base vide, la restaure, remet les fichiers (les anciens sont gardés à côté, dans `fichiers.avant-restauration-…`), puis redémarre le site. Compter quelques minutes, pendant lesquelles le site de cet environnement est coupé.

## Cas 2 · Le serveur est perdu
1. Commander un nouveau serveur (Debian 13) et faire pointer les adresses vers lui (guide, étapes 5 et 6).
2. Lancer l'installation depuis le Mac : `bash deploy/serveur/installer-depuis-le-mac.sh` (guide, étape 7). De nouveaux mots de passe de base sont générés.
3. **Remettre les anciennes `CLE_REPONSES`** à la place des nouvelles, sinon les réponses secrètes en cours deviennent illisibles : `ssh debian@…`, puis `sudo nano /srv/minax/secrets/production.env` (et `preprod.env`), remplacer la valeur de `CLE_REPONSES` par celle du gestionnaire de mots de passe.
4. Renvoyer la dernière sauvegarde depuis le Mac du PO (`~/Document/minax-sauvegardes/`) vers `/srv/minax/sauvegardes/AAAA-MM-JJ/` : commande dans `deploy/sauvegarde/COPIE-SUR-LE-MAC.md`.
5. Remettre le site en préproduction (relancer la dernière automatisation « Préproduction » dans GitHub, onglet Actions), puis la production depuis le Mac (`bash deploy/production.sh`).
6. `sudo minax-restaurer AAAA-MM-JJ production`, puis la même chose pour `preprod` si besoin.

La copie sur le Mac a au plus un jour de retard (plus si le Mac est resté éteint). En dernier recours, il reste la sauvegarde hebdomadaire d'OVHcloud (jusqu'à 7 jours de perte).

## Pourquoi la base est recréée vide
Les migrations peuvent retirer au site des droits sur certaines tables (par exemple les compteurs secrets). Restaurer par-dessus une base existante redonnerait ces droits, par le jeu des droits par défaut. `minax-restaurer` repart donc d'une base vide, et la sauvegarde remet elle-même les droits exacts à la fin. Ne pas restaurer « à la main » avec `pg_restore --clean`.
