# Plan de mise en ligne · La Commande du Minax

*Agent mise-en-ligne · mis à jour le 16/12/2026. L'historique des choix est dans Git et dans `docs/decisions/`.*

## En bref
- **Adresse achetée par le PO** (16/12/2026) : `lacommandeduminax.com` (10,19 € TTC la 1re année, puis 17,15 € TTC/an). `minax.fr` (adresse courte) : plus tard.
- **Serveur** : OVHcloud VPS-1, **5,39 € TTC/mois sans engagement** (ou 4,57 € TTC/mois avec un engagement de 12 mois), à Erith (Royaume-Uni), sous Debian 13.
- **Coût de la 1re année** : environ **81 € TTC** pour tout (serveur sans engagement + les deux adresses), soit à peu près 6,70 € par mois.
- **Sauvegardes** : celle d'OVHcloud est hebdomadaire ; nos sauvegardes de nuit la complètent (section 4).
- **Protection de la production** : dépôt privé, mise en production lancée uniquement depuis le Mac du PO (tranché le 16/12, section 5).

---

## 1. Le nom de domaine

### Où en est `minax.com`
Enregistré depuis 1998, renouvelé jusqu'en février 2027 (relevé du chef de projet, voir `docs/decisions.md`). Aucune annonce de vente trouvée sur le web. Pour l'avoir, il faudrait contacter son propriétaire, souvent via un intermédiaire payant. Pour un nom de 5 lettres en `.com` aussi ancien, le prix se compte en général en centaines ou en milliers d'euros, sans garantie de réponse. **Recommandation : abandonner `minax.com`.**

### Les candidats libres
Libres au 16/12/2026 d'après les registres (relevé du chef de projet). Les registres ne répondent pas depuis notre environnement de travail : **la disponibilité sera confirmée par la page de commande OVHcloud au moment de l'achat.**

| Adresse | Pour | Contre | 1re année | Années suivantes |
|---|---|---|---|---|
| **`lacommandeduminax.com`** (retenu) | Le vrai nom du site, en `.com` comme souhaité | Long à taper (mais le lien sera surtout partagé dans WhatsApp ou Discord) | 10,19 € TTC | 17,15 € TTC |
| `commandeduminax.com` | Un peu plus court | Ce n'est pas exactement le nom | 10,19 € TTC | 17,15 € TTC |
| `leminax.com` / `lesminax.com` | Courts, en `.com` | S'éloignent du nom « La Commande du Minax » | 10,19 € TTC | 17,15 € TTC |
| `chezminax.com` / `minaxclub.com` | Courts, en `.com` | Idem | 10,19 € TTC | 17,15 € TTC |
| **`minax.fr`** (adresse courte, plus tard) | Très court, mémorable | `.fr` plutôt que `.com` ; réservé aux habitants de l'Union européenne | 5,99 € TTC | 9,35 € TTC |
| `lacommandeduminax.fr` / `commandeduminax.fr` | Protège le nom en `.fr` | Pas indispensable | 5,99 € TTC | 9,35 € TTC |

Prix OVHcloud relevés le 16/12/2026 : `.com` à 8,49 € HT puis 14,29 € HT/an ; `.fr` à 4,99 € HT puis 7,79 € HT/an (TTC = HT + 20 % de TVA).

### Comment les adresses seront utilisées
| Adresse | Rôle |
|---|---|
| `lacommandeduminax.com` | Le site des amis (production) |
| `www.lacommandeduminax.com` | Redirige vers l'adresse principale |
| `preprod.lacommandeduminax.com` | La préproduction (copie de test) |
| `minax.fr` et `www.minax.fr` (plus tard) | Redirigeront vers l'adresse principale |

Les redirections sont faites **par notre propre serveur** (Caddy), pas par un service de redirection d'OVHcloud : tout reste chez nous. Chez OVHcloud, on n'utilise que la gestion des adresses (la « zone DNS », incluse avec le domaine). On n'utilise **pas** l'e-mail ni le petit hébergement offerts avec le domaine.

## 2. Le serveur OVHcloud

| | VPS-1 (gamme 2027) |
|---|---|
| Puissance | 2 cœurs, 4 Go de mémoire, 40 Go de disque rapide (NVMe) |
| Réseau | 500 Mbit/s, trafic illimité, adresses IPv4 et IPv6, protection anti-attaques (anti-DDoS) incluse |
| Prix sans engagement | 4,49 € HT, soit **5,39 € TTC/mois** |
| Prix avec engagement 12 mois | 3,81 € HT, soit **4,57 € TTC/mois** |
| Sauvegarde incluse | **Une par semaine** (« Sauvegarde hebdomadaire incluse » sur la page OVHcloud) |
| Sauvegarde Premium (option) | Chaque jour, 7 jours gardés : +1,10 € HT, soit +1,32 € TTC/mois |
| Disponibilité garantie | 99,9 % |

Sources : [page VPS d'OVHcloud](https://www.ovhcloud.com/fr/vps/) pour la fiche technique, la sauvegarde et le prix avec engagement ; [baromètre Uplink Tech](https://uplinktech.io/barometre-prix-vps) pour le prix sans engagement (à confirmer sur la page de commande).

**Est-ce assez puissant ?** Oui, largement, pour un groupe de 5 à 30 amis : le serveur fera tourner la production **et** la préproduction (deux copies de l'application), une base PostgreSQL avec deux bases séparées, et Caddy pour le HTTPS. On pourra passer au VPS-2 (8,65 € TTC/mois) plus tard si besoin.

**Réglages recommandés à la commande** :
- Localisation : **Erith (Royaume-Uni)**, la seule disponible le 16/12/2026 (la France était en rupture). Le Royaume-Uni bénéficie d'une décision d'adéquation de l'UE.
- Système : **Debian 13** (ou la Debian la plus récente proposée), sans application préinstallée. Nous installons Docker nous-mêmes.
- Clé SSH : celle que le PO aura créée à l'étape 2 du guide.

## 3. Comment c'est organisé sur le serveur
| Élément | Rôle | Fichier |
|---|---|---|
| Caddy | HTTPS automatique (Let's Encrypt), `www` redirigé, préproduction non indexée, envois limités à 100 Mo sur `/api/fichiers` et 10 Mo ailleurs. Tourne sur le réseau du serveur (pas derrière les ports de Docker) pour voir la vraie adresse des visiteurs, IPv6 compris ; joint les sites par leur port local (`127.0.0.1:3000` production, `127.0.0.1:3001` préproduction) | `deploy/Caddyfile`, `deploy/compose.yml` |
| PostgreSQL 18 | une seule base, deux bases séparées `minax_preprod` et `minax_production` ; pour chacune un rôle `minax_migrations_<env>` (structure) et un rôle `minax_app_<env>` (données). Aucun port ouvert, aucun accès à Internet, aucune requête écrite dans les journaux | `deploy/compose.yml`, `deploy/postgres/initialiser.sh` |
| `app_preprod`, `app_production` | les deux copies du site, en lecture seule, sans droits d'administrateur, mémoire limitée ; seule sortie vers Internet : les sources du catalogue | `deploy/compose.yml` |
| `/srv/minax/secrets/` | mots de passe des bases et `CLE_REPONSES`, générés sur le serveur, jamais dans le dépôt ni dans les sauvegardes | créés par `deploy/serveur/preparer.sh` |
| `minax-deployer` | seule commande que les clés de déploiement peuvent lancer (une clé par environnement) | `deploy/serveur/minax-deployer` |
| `minax-sauvegarder`, `minax-restaurer` | sauvegarde de nuit, restauration | `deploy/sauvegarde/` |
| `minax-secret` | ajouter un secret plus tard (par exemple `TMDB_JETON`) sans qu'il s'affiche | `deploy/serveur/minax-secret` |

Préparation et sécurisation : `deploy/serveur/preparer.sh`, lancé une fois depuis le Mac du PO par `deploy/serveur/installer-depuis-le-mac.sh` (aucun assistant n'a de clé du serveur). Connexion par clé uniquement, pas de connexion administrateur directe, pare-feu (22, 80, 443), mises à jour de sécurité automatiques (redémarrage la nuit si le noyau l'exige), Docker en paquets Debian.

## 4. Les sauvegardes
1. **Chaque nuit** (vers 3 h 30, heure de Paris) : les deux bases (`pg_dump`) et les fichiers envoyés, gardés 14 jours dans `/srv/minax/sauvegardes/`, avec une empreinte de contrôle.
2. **Copie hors du serveur** : le Mac du PO tire chaque jour la dernière sauvegarde et garde 14 jours (`deploy/sauvegarde/COPIE-SUR-LE-MAC.md`, choix du PO du 16/12). La variante OVHcloud Object Storage (`deploy/sauvegarde/HORS-SERVEUR.md`) reste prête mais n'est pas retenue.
3. **Restauration testée** le 16/12/2026 (base et fichiers, droits compris), puis retestée le même jour à 18 h 50 avec les migrations 0000 à 0005 : `deploy/RESTAURER.md`.
4. `CLE_REPONSES` n'est jamais sauvegardée avec les données : le PO en garde une copie dans son gestionnaire de mots de passe.

## 5. Préproduction et production
**Préproduction, automatique** (`.github/workflows/preprod.yml`) : à chaque fusion dans `main`, les vérifications tournent ; si elles passent, GitHub construit l'image du site et celle des migrations, et les envoie au serveur **par SSH, sans registre d'images** (décision `docs/decisions/validees/2026-12-16-images-docker-par-ssh.md`). Le serveur vérifie que le paquet ne contient que les deux images de cette version, applique les migrations et l'import des éditions, démarre la nouvelle version et vérifie qu'elle répond. Sinon, il remet la précédente.

**Production, depuis le Mac du PO uniquement** (`deploy/production.sh`) : la clé `~/.ssh/minax-production` n'existe que sur ce Mac et est protégée par une phrase secrète, jamais confiée au trousseau. Le serveur n'accepte de mettre en production qu'une version qui a déjà fonctionné en préproduction, avec sa configuration (`compose.yml`, `Caddyfile`). Retour en arrière : la même commande avec une version précédente (les 5 dernières sont gardées sur le serveur).

**Ce que chaque clé peut faire**
| Clé | Où elle est | Ce qu'elle peut faire sur le serveur |
|---|---|---|
| clé habituelle du PO (`minax-po`) | Mac du PO | administrer le serveur (utilisateur `debian`) |
| `minax-preprod` | secret GitHub `SSH_PREPROD` | seulement `deployer <version>` en préproduction, et lire l'état |
| `minax-production` | Mac du PO, avec phrase secrète | seulement `promouvoir <version>` en production, et lire l'état |

Limite connue : la configuration du serveur (`compose.yml`, `Caddyfile`) n'est appliquée qu'à la mise en production, puisqu'elle est commune aux deux copies du site. Un changement de configuration se teste donc en local avant.

**Au premier lancement de la production** (Caddy passe sur le réseau du serveur, `docs/securite/2026-12-16-avant-production.md`, P1) : la préproduction répond en erreur 502 jusqu'à sa mise à jour suivante. Le chef de projet fusionne une PR dans `main` juste après le lancement, ce qui la remet en service.

## 6. Ce qui reste à faire par le PO
Voir `deploy/GUIDE-PO.md`, étapes 7 à 9 : lancer l'installation depuis son Mac, puis recopier deux variables et un secret dans GitHub.

## 7. Dépendances
Rien de nouveau côté fonctionnement du site : OVHcloud (serveur, domaine) et GitHub. Pour l'installation et les certificats : Let's Encrypt (via Caddy, prévu dans la pile), Docker Hub (images officielles de Caddy, PostgreSQL et Node, figées par leur empreinte) et les dépôts Debian. Détail : `docs/dependances.md`.

## Le serveur (livré le 16/12/2026)
| | |
|---|---|
| Nom OVHcloud | `vps-bc5f0b16.vps.ovh.net` |
| Localisation | Erith (Royaume-Uni) |
| Adresse IPv4 | `51.38.70.134` |
| Adresse IPv6 | `2001:41d0:801:2000::5859` |
| Système | Debian 13, utilisateur `debian` (connexion par clé SSH) |
| Sauvegarde OVHcloud | automatique (hebdomadaire) activée |

Ces adresses ne sont pas des secrets : elles sont publiques via le DNS. La zone DNS est réglée par le thread « Commander et configurer le VPS OVHcloud ».
- Encore ouverts : sauvegarde Premium (question 4), dépôt public ou privé (question 6).
