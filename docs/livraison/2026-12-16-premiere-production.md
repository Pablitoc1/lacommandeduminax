# Dossier de livraison · Première mise en production

*Agent mise-en-ligne. Préparé le 16/12/2026, mis à jour le 17/12/2026 à 11 h 30 (heure de Paris). Statut : **prêt**. Le PO lance quand il veut, depuis son Mac, avec `deploy/MISE-EN-PRODUCTION.md`.*

## En bref
Tout ce qui bloquait est vert. La version à mettre en production est celle de la préproduction au moment du lancement ; Claude en donne les 8 premiers caractères dans le fil, après avoir vérifié que Safari est vert dessus. Restent trois points orange, qui n'empêchent pas de lancer.

## Le lien à essayer avant
Préproduction, à ouvrir sur ton téléphone : https://preprod.lacommandeduminax.com

C'est exactement ce que recevra la production. Les comptes et les réponses de la préproduction (dont les comptes de test `claude-test` et `claude-admin`) ne passent pas en production : tout le monde repart de zéro, le PO compris.

## Ce qui change pour les amis
Le site ouvre pour la première fois sur `https://lacommandeduminax.com` :
- création de compte ouverte : pseudo, puis passkey (Face ID, Touch ID, Windows Hello) ou mot de passe en secours ;
- The Jungles 2026 aux couleurs des awards (le jaune et la cloche) : propositions par thèmes en affiches, extraits Deezer, nommés par thème, vote, coulisses, et la cérémonie en spectacle (podium sous trois cloches, compte à rebours, confettis), lancée par le PO pour le show Discord ;
- « Mon année » : le récap perso façon Wrapped, à la fin du vote ;
- le palmarès 2025 et les éditions en affiches ;
- profil avec photo ou figurine, logo animé avec les têtes de la bande, chargements animés par la bande ;
- recherche d'œuvres avec affiches : musique, jeux, animés, livres. Films et séries (TMDB) et vidéos YouTube s'allument quand leur clé est posée sur le serveur.

L'édition 2026 démarre « en préparation », visible du seul administrateur : le PO ouvre les propositions depuis l'admin, quand il veut.

## Ce qui doit être vert
| N° | Point | État au 17/12, 11 h 30 |
|---|---|---|
| 1 | Vérifications automatiques vertes sur la version livrée, Safari (iPhone) compris (choix du PO du 16/12, 20 h 09) | **vert** : tout est vert sur `03ae534a`, Safari compris (dernière version contrôlée ; Claude revérifie celle du lancement). Préproduction à jour, `/api/sante` répond. |
| 2 | Sécurité (#31) : accès vérifiés, amis en 4G/5G (IPv6) réglé, envois de fichiers limités | **vert**. Le réglage IPv6 ne s'applique qu'au lancement : Claude le vérifie juste après. |
| 3 | Sauvegarde de nuit et copie hors serveur | **vert** : la sauvegarde de cette nuit est copiée et vérifiée sur le Mac (`~/Document/minax-sauvegardes/`, 17/12 à 7 h 06). |
| 4 | Ambiance des Awards (le jaune et la cloche) | **vert** (#38, #53). |
| 5 | Restauration d'une sauvegarde sur le vrai serveur | **orange** : testée en local (#31), pas encore sur le serveur. Sans risque pour le lancement : la production part vide. À faire sur la préproduction dans les prochains jours. |
| 6 | Clés YouTube et TMDB | **orange** : pas encore posées, ces deux sources restent éteintes ; le reste du catalogue marche. Elles se posent après le lancement, sans redéploiement (pas-à-pas, partie D). |
| 7 | Essai complet sur l'iPhone du PO (inscription Face ID, proposition, vote, cérémonie) | **orange** : conseillé sur la préproduction ; sinon, fait sur la production juste après le lancement, avant de partager le lien. |

## Les changements de la base
La base de production est neuve : le lancement applique toutes les migrations d'un coup (0000 à 0009, dont 0007 figurine, 0008 récap privé, 0009 YouTube), puis importe les éditions 2025 et 2026. Rien à faire à la main.

## Le serveur
- `https://lacommandeduminax.com` et `www` : certificats HTTPS valides ; « 502 » tant que le site de production n'est pas démarré, c'est normal.
- L'installation a créé la base de production, ses secrets et l'accès réservé à la clé de production, qui n'existe que sur le Mac du PO. Aucun assistant n'a d'accès au serveur.
- Copie du projet sur le Mac : `~/Document/minax-installation` (le `git pull` du pas-à-pas la met à jour).

## Risques connus
- **Préproduction coupée juste après le premier lancement** : la configuration du serveur (`compose.yml`, `Caddyfile`) ne s'installe qu'à la mise en production. Juste après, la préproduction peut répondre « 502 » jusqu'à la fusion suivante dans `main`. Claude fusionne une PR tout de suite après pour la remettre en service. La production n'est pas touchée.
- **Pseudo du PO** : l'inscription est ouverte. Le PO crée son compte juste après le lancement, avant de partager le lien, puis devient administrateur.
- **Réponses secrètes** : `CLE_REPONSES` n'est pas dans les sauvegardes, volontairement. Le PO garde celle de la production dans son gestionnaire de mots de passe.
- **Une version publiée entre-temps** : si une PR est fusionnée avant le lancement, la préproduction change de version. Si la version affichée par le script ne commence pas comme celle donnée par Claude, le PO tape `non` et demande à Claude (Safari doit être vert sur cette version-là aussi).

## Revenir en arrière
- **Si le site ne répond pas après le lancement** : pour un premier lancement, il n'y a pas de version précédente. Le site affiche une erreur, les amis n'ont rien perdu puisqu'ils n'ont encore rien fait. Copier le message à Claude.
- **Revenir à une version précédente** (lancements suivants) : `bash deploy/production.sh <version>`. Claude donne la version. Seules les versions qui ont marché en préproduction et que le serveur a gardées (les 5 dernières) sont acceptées.
- **Ce qui ne revient pas en arrière** : les changements de structure de la base. Les données des amis restent.
- **En dernier recours** : restaurer la sauvegarde de la nuit (`deploy/RESTAURER.md`, cas 1). Seul le PO la lance en production.

## Après le lancement
Claude vérifie la production : le site s'ouvre, `/api/sante` répond, une inscription et une connexion marchent, le parcours principal s'affiche, les visiteurs en IPv6 sont vus avec leur vraie adresse. Résultat écrit en bas de ce dossier.

## Vérification après le lancement (17/12, 11 h 30)
Production lancée par le PO depuis son Mac le 17/12 vers 11 h 25 (heure de Paris).
- `https://lacommandeduminax.com/api/sante` : `{"statut":"ok"}`.
- Accueil, connexion, création de compte et page The Jungles : réponse 200, titres attendus.
- Pas de compte de test créé en production (inscription ouverte, pseudos réservés aux amis) : la première inscription est celle du PO.
- Préproduction : « 502 » juste après, comme prévu ; remise en route par la fusion de cette PR.
- Reste : IPv6 des visiteurs en 4G/5G à confirmer (journal de Caddy, depuis le Mac du PO), clés YouTube et TMDB à poser en production (partie D), restauration sur le vrai serveur.
