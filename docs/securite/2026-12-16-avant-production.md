# Revue de sécurité complète avant la production · 16/12/2026

Relecture de `main` au commit `42062c7` (PR #29 comprise), du serveur tel que le décrit `deploy/`, et des tests d'accès ajoutés dans la même PR (`tests/unitaires/acces/qui-voit-quoi.test.ts`). Fait suite à `2026-12-16-comptes.md` (comptes, PR #11), dont les points sont repris en bas.

## Verdict : Feu vert pour la production, une fois cette PR fusionnée (mise à jour de 18 h 55)

Le site protège bien ce qu'il doit protéger : chaque porte d'entrée vérifie qui demande, les votes et réponses secrètes sont illisibles pour tous sauf leur auteur (y compris en lisant la base), et rien des résultats ne sort avant la cérémonie. Les 18 tests d'accès le confirment, profil par profil et étape par étape.

Les trois points importants trouvés par la revue sont traités dans la même PR (#31) :

| N° | Gravité | Problème | État |
|---|---|---|---|
| P1 | important | Les amis en 4G/5G (IPv6) étaient vus comme une seule connexion : le soir du lancement, inscriptions et connexions se seraient bloquées pour tous | **corrigé** (Caddy sur le réseau du serveur), s'applique au premier lancement de la production |
| P2 | important | N'importe quel inscrit pouvait remplir le disque du serveur avec des envois ; disque plein = site et base arrêtés | **corrigé** (place libre minimale, quota par compte, ménage) |
| P3 | important | Restauration de la sauvegarde à revérifier avec la base actuelle ; aucune copie hors du serveur | **restauration retestée** avec les vrais scripts ; copie hors serveur : chaque jour sur le Mac du PO (`deploy/sauvegarde/COPIE-SUR-LE-MAC.md`), clé en lecture seule à commande forcée |
| P4 | mineur | Points mineurs restants du rapport des comptes (file argon2 sans plafond, N2, M5) | dev-back, mise-en-ligne |
| P5 | mineur | Pas de politique de sécurité du contenu (CSP) sur les pages | mise-en-ligne, Codex |
| P6 | mineur | Le relais d'images des catalogues n'a pas de limite par compte | dev-back |

- **Préproduction : Feu vert** (aucune vraie donnée).
- **Production : Feu vert** une fois cette PR fusionnée. Deux réserves, à accepter par le chef de projet : la copie hors du serveur (sur le Mac du PO) ne tourne qu'une fois son installation lancée par le PO, et la sauvegarde de nuit du vrai serveur n'a pas été relue par un assistant (aucun n'a la clé SSH). Les mineurs peuvent suivre.

---

## P1 · Les visiteurs en IPv6 partageaient une seule adresse (rapport des comptes, I2) : corrigé

**Ce qui se passe.** Les limites contre les abus comptent par adresse IP. Le code regroupe déjà bien les IPv6 par bloc `/64` (`cleAdresse`). Mais sur le serveur, le réseau Docker de Caddy n'a pas l'IPv6 activé (`deploy/compose.yml` : `public: {}`). Dans ce cas, Docker fait entrer les connexions IPv6 par son relais (`docker-proxy`), et Caddy voit l'adresse interne du pont Docker (du type `172.18.0.1`) pour **tous** les visiteurs IPv6. Les réseaux mobiles français passent presque tous en IPv6. Conséquences, pour tous les amis en 4G/5G réunis :
- 15 inscriptions par heure au total (`INSCRIPTIONS_PAR_HEURE`) ;
- 20 mauvais mots de passe tapés par n'importe qui en IPv6 bloquent la connexion par mot de passe de tous les visiteurs IPv6 (30 s, puis jusqu'à 15 min) ;
- 30 débuts de passkey par minute au total.

C'est une panne, pas une fuite : rien ne devient lisible. Mais elle tomberait le soir du lancement, quand tout le monde s'inscrit en même temps depuis son téléphone.

**Le serveur installe Docker depuis Debian 13, qui fournit la version 26** (paquet `docker.io` 26.1.5). Dans cette version, Docker ne gère pas lui-même le pare-feu IPv6 : les connexions IPv6 vers les ports qu'il publie passent par son relais, et Caddy ne voit que l'adresse interne du relais. Le problème était donc quasi certain. Le PO n'a pas eu à le vérifier.

**Correction (mise-en-ligne, faite).** Caddy tourne maintenant sur le réseau du serveur lui-même (`network_mode: host` dans `deploy/compose.yml`) : c'est lui qui reçoit chaque connexion, IPv4 comme IPv6, et il voit la vraie adresse de chaque visiteur. Les deux copies du site ne sont joignables que depuis le serveur (`127.0.0.1:3000` pour la production, `127.0.0.1:3001` pour la préproduction), jamais depuis Internet. Le pare-feu `ufw` ouvrait déjà 80 et 443 (TCP et UDP).
- Choisie parce qu'elle marche quelle que soit la version de Docker, sans commande à lancer sur le serveur, et ne change rien si l'IPv6 était déjà correcte. L'autre piste (`enable_ipv6` sur le réseau Docker) demandait sur Docker 26 de modifier `/etc/docker/daemon.json` et de redémarrer Docker à la main.
- Essayée en local avec ces fichiers (Docker 29, Compose 5) : Caddy voit l'adresse réelle du visiteur et la transmet au site ; le port du site ne répond pas depuis l'extérieur ; le passage de l'ancienne configuration à la nouvelle se fait par la commande même qu'utilise `minax-deployer`.
- **Quand ça s'applique** : la configuration du serveur n'est installée qu'à la mise en production (`appliquer_configuration`). Au premier lancement de la production, Caddy et la production passent tout de suite sur le nouveau réglage. La **préproduction**, elle, ne répond plus (erreur 502) jusqu'à sa prochaine mise à jour, c'est-à-dire la fusion suivante dans `main` : le chef de projet fusionne une PR juste après le premier lancement. Rien à faire pour le PO.
- Retour en arrière : remettre en production une version précédente réinstalle l'ancienne configuration, qui fonctionne toujours (les ports locaux en plus ne gênent pas).

## P2 · N'importe quel inscrit pouvait remplir le disque : corrigé

**Fichiers** : `src/app/api/fichiers/route.ts`, `src/server/fichiers/service.ts`, `src/server/fichiers/videos.ts`.

**Ce qui se passe.** L'inscription est ouverte. Chaque compte peut envoyer 60 fichiers par heure, jusqu'à 100 Mo chacun. Les vidéos attendent leur tour dans `attente/` avec leur taille d'origine, et la file les réduit une à la fois. Il n'y a ni quota par compte, ni seuil de place libre, ni ménage des fichiers jamais utilisés (noté « reste à faire » depuis B7). Un seul inconnu, avec quelques comptes, peut envoyer plusieurs dizaines de Go en une soirée. Le disque est partagé avec PostgreSQL et les sauvegardes : disque plein, la base s'arrête, la sauvegarde de nuit échoue, le site tombe (préproduction et production ensemble).

**Correction proposée (dev-back)** :
1. Seuil de place libre : refuser tout envoi (`FICHIER_REFUSE`, « Plus de place pour l'instant ») quand il reste moins de 5 Go sur le disque des fichiers (`statfs`).
2. Quota par compte : par exemple 2 Go au total et 20 envois par heure (au lieu de 60).
3. Ménage : effacer les fichiers envoyés mais jamais rattachés à une réponse ni à une photo de profil au bout de 24 h, et les originaux de `attente/` d'une vidéo échouée.
4. Test unitaire pour chacun.

**Fait (dev-back)** : `src/server/fichiers/limites.ts`, appelé par `POST /api/fichiers` avant de recevoir quoi que ce soit.
- moins de 5 Go libres sur le disque des fichiers (en comptant l'envoi) : « Plus de place pour les envois pour l'instant » ;
- 2 Go envoyés au plus par compte (vidéos en attente comprises, vidéos échouées non comptées) ; sans taille annoncée, l'envoi compte pour 100 Mo ;
- 20 envois par heure et par compte (au lieu de 60) ;
- ménage au plus une fois par heure, après un envoi : les envois de plus de 24 heures qui ne sont ni une photo de profil, ni dans une réponse signée, ni une affiche sont effacés (disque et base). Une vidéo en cours de réduction n'est jamais touchée. Par prudence, rien n'est effacé tant qu'une édition ouverte a une question « moment » secrète.
- 5 tests (`tests/unitaires/back/limites-fichiers.test.ts`) ; ils échouent bien si le ménage oublie les photos de profil (essai fait puis annulé).

## P3 · Sauvegardes : restauration retestée, copie sur le Mac du PO

La restauration avait été testée le matin du 16/12, avant la plupart des migrations. **Retestée le 16/12 à 18 h 50** avec la base d'aujourd'hui (migrations 0000 à 0005, éditions 2025 et 2026 importées, comptes, membres, réponses secrètes, une photo), sur une copie locale du serveur montée avec le vrai `compose.yml` et le vrai `initialiser.sh` :
1. `minax-sauvegarder` (le vrai script) : sauvegarde complète des deux bases et des fichiers, empreintes écrites, état « ok » noté ;
2. données abîmées exprès (réponses secrètes effacées, un compte supprimé, la photo supprimée) ;
3. `minax-restaurer <jour> preprod` (le vrai script) : empreintes vérifiées, site arrêté, base recréée, données et fichiers remis, site redémarré.

Résultat : **les 18 tables reviennent identiques** (nombre de lignes et empreinte du contenu), **les droits aussi** (y compris les droits par défaut et ceux que les migrations retirent), la photo revient avec le bon propriétaire, et le site peut à nouveau lire et écrire.

Ce qui reste :
- Le PO : lancer une fois `bash deploy/sauvegarde/installer-copie-mac.sh` sur son Mac (choisi le 16/12). D'ici là, une panne grave du serveur ne laisse que la sauvegarde hebdomadaire d'OVHcloud (jusqu'à 7 jours de perte).
- La sauvegarde de nuit du vrai serveur n'a pas été relue (aucun assistant n'a la clé SSH). Le premier lancement de la production est l'occasion de le faire : `sudo cat /srv/minax/etat/derniere-sauvegarde` doit afficher « ok » et la date du jour. Une fois la copie sur le Mac installée, `derniere-copie.txt` à « ok » le confirme aussi.
- À savoir : `CLE_REPONSES` n'est volontairement pas dans nos sauvegardes. Si le serveur est perdu **pendant** le vote, les votes secrets de l'édition en cours sont perdus aussi (les totaux d'une édition terminée, eux, sont dans la base sauvegardée). C'est le prix du secret.

## P4 · Points mineurs restants du rapport des comptes

- **File argon2 sans plafond** (ancien I1, dev-back) : refuser au-delà de 20 calculs en attente dans `avecPlace` (`src/server/auth/motdepasse.ts`).
- **N2** (dev-back) : `cleAdresse("::ffff:1.2.3.4")` regroupe toutes ces adresses ensemble ; garder la partie IPv4. Sans effet derrière Caddy aujourd'hui.
- **M5** (mise-en-ligne) : `deploy/GUIDE-PO.md` ne dit pas encore comment devenir administrateur de la production. À écrire avant le lancement : « inscris-toi tout de suite après la mise en production, puis lance `npm run compte:admin -- <pseudo>` et vérifie la date de création affichée avant `--oui` » (un inconnu pourrait réserver le pseudo « nain » avant).

## P5 · Pas de politique de sécurité du contenu (CSP)

Les réponses du site n'ont pas d'en-tête `Content-Security-Policy` (les photos et images relayées en ont une, stricte). Aujourd'hui, React échappe tout le texte et aucun contenu des membres n'est affiché en HTML brut : pas de faille connue. Une CSP limiterait les dégâts d'une erreur future. À poser avec Codex quand l'interface sera stable (Next.js 16 sait la générer avec un `nonce`), dans `deploy/Caddyfile` ou par `next.config.ts`.

## P6 · Relais d'images des catalogues

`GET /api/catalogue/image` (membres seulement) accepte n'importe quelle image des serveurs autorisés (par exemple tout `archive.org`), la réduit et la garde sur le disque, sans limite par compte ni plafond de place. Lent à exploiter (une image de 50 Ko environ à la fois), mais il s'ajoute à P2. Correction (dev-back) : limite par compte (par exemple 300 images par heure) et prise en compte dans le seuil de place libre de P2.

---

## Ce qui a été vérifié et qui va bien

### Qui voit quoi (tests d'accès, 18 tests, par les vraies portes d'entrée)
Testé sur une vraie base, en passant par les actions serveur, les lectures des pages et les routes `/api`, avec le cookie de session de chaque profil :

| | Visiteur | Hors communauté | Désactivé | Membre | Organisateur | Administrateur |
|---|---|---|---|---|---|---|
| Lire l'édition, répondre, proposer, voter | non (`NON_CONNECTE`) | non | non | oui | oui | oui |
| Photos, images, recherche d'œuvres | non (401) | non (403) | non (403) | oui | oui | oui |
| Coulisses (qui a participé, combien) | non | non | non | non | oui, sans le contenu | oui, sans le contenu |
| Liste des comptes | non | non | non | non | oui, sans empreinte ni jeton | oui |
| Lien de réinitialisation, désactivation | non | non | non | non | sur un simple membre seulement | oui, sauf sur lui-même |
| Changer d'étape, retirer une proposition | non | non | non | non | non | oui |
| Résultats pendant la cérémonie | non | non | non | non | non | oui |
| Palmarès publié | non | non | non | oui | oui | oui |

Et aussi :
- Pendant la préparation, seul l'administrateur voit l'édition.
- Un envoi de fichier venu d'un autre site est refusé, même connecté (en-tête `Origin`).
- `/api/sante` ne renvoie que `{"statut":"ok"}`.

### Secret des réponses et du vote
- Les propositions des autres s'affichent comptées, jamais avec le nom ou l'identifiant de qui les a faites (même dans la modération de l'administrateur).
- Une réponse secrète ou un vote est rangé sous un code HMAC qui ne dit rien du compte, et chiffré en AES-256-GCM : en base, ni le texte, ni les clés des nommés, ni l'identifiant du compte n'apparaissent, sous aucune forme (texte ou hexadécimal). La table n'a aucune colonne « compte ».
- Chacun relit sa propre réponse ; un autre membre, un organisateur ou l'administrateur ne la retrouvent nulle part dans ce que le site leur renvoie.
- Aucun résultat avant la cérémonie, administrateur compris (lecture et image du palmarès refusées) ; aucune ligne dans la table des totaux avant la clôture.
- À la cérémonie, toutes les réponses secrètes de l'édition sont effacées : seuls les totaux restent. Même son auteur ne peut plus relire son vote.
- Au palmarès, les questions secrètes n'ont aucun nom d'auteur ; les questions signées gardent le prénom (c'est voulu).
- Un compte désactivé pendant le vote perd ses votes secrets, et sa session ne sert plus.
- Limites connues et consignées : l'administrateur du serveur (accès à la base **et** à `CLE_REPONSES`) pourrait lire les réponses pendant le vote (`docs/architecture/awards-2026.md`) ; un organisateur peut prendre un compte de simple membre par un lien de réinitialisation, mais le membre le voit sur son profil (`a-trancher/2026-12-16-reinitialisation-et-secret-du-vote.md`, l'affichage est fait dans `Profil.tsx`). La sauvegarde hebdomadaire d'OVHcloud contient le serveur entier (base et clé) : l'accès au compte OVHcloud du PO vaut l'accès au serveur ; double authentification conseillée sur ce compte.

### Comptes (suite du rapport du 16/12)
B1, I1 (sauf le plafond, voir P4), I3, M1, M4, M6, M7, M8 et **N1** sont corrigés. N1 : une connexion réussie ne compte plus contre l'adresse (`rembourser` ou `retirerEchec`). M3 : l'inscription compare aussi le pseudo aux noms affichés des autres comptes (`identifiantLibre`). M9 : la page `/reinitialiser` efface le jeton de l'adresse après l'avoir lu.

### Logiciel et dépendances
- Next.js **16.5.2** : c'est la version corrective de la publication de sécurité du 15/12/2026 (huit failles graves corrigées). Rien de plus récent à appliquer.
- `npm audit --omit=dev` : **0 vulnérabilité**. `npm audit` complet : les 4 modérées connues de `drizzle-kit` (outil des migrations, sans port ouvert), inchangées.
- Aucun secret dans l'historique Git (recherche de clés privées, jetons GitHub, clés AWS, `CLE_REPONSES` remplies, fichiers `.env` ou `.pem`). Seul `.env.exemple` est suivi. Les fichiers `.env*` n'ont pas été ouverts.

### Serveur (d'après `deploy/`)
- SSH par clé seulement, pas d'administrateur direct, deux utilisateurs autorisés ; pare-feu `ufw` (22 limité, 80, 443) ; mises à jour de sécurité automatiques.
- Application sans droits administrateur (`USER node`), système de fichiers en lecture seule, toutes les capacités retirées, `no-new-privileges`, mémoire limitée ; port 3000 jamais publié.
- PostgreSQL sur un réseau privé sans accès à Internet, aucun port ouvert, et jamais le contenu des requêtes dans ses journaux.
- Caddy ne fait confiance à aucun `X-Forwarded-For` venu d'Internet : impossible de tricher sur son adresse. HSTS, `nosniff`, `X-Frame-Options: DENY`, préproduction non indexée.
- La clé de la préproduction ne peut lancer que `minax-deployer preprod` ; la production ne part que du Mac du PO, avec une version déjà passée en préproduction.

### Indépendance
Aucun appel vers un service externe non listé : les catalogues (Deezer, AniList, Steam, Open Library, TMDB éteint) sont appelés par notre serveur seulement, sans information sur la personne, et leurs images sont relayées par nous.

## Ce qui n'a pas été vérifié ici
- Le serveur réel (aucun assistant n'a la clé SSH) : sa version de Docker vient du paquet de Debian 13 ; la correction de P1 ne dépend pas de cette version.
- Les écrans de Codex au-delà de ce qui touche la sécurité (jeton de réinitialisation, affichage de la dernière réinitialisation).
