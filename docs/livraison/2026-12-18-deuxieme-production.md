# Dossier de livraison · Deuxième mise en production

*Agent mise-en-ligne. Préparé le 18/12/2026 à 12 h (heure de Paris). Statut : **prêt** dès que Claude a donné la version dans le fil (Safari vert dessus). Le PO lance depuis son Mac, avec `deploy/MISE-EN-PRODUCTION.md`, partie B (étapes 1 à 4 seulement).*

## En bref
Tout ce qui a été construit depuis la première mise en production (17/12 vers 11 h 25) part en ligne : jeux, son, mode sombre, figurines, nouveau contenu des Jungles 2026. Rien n'est perdu : les comptes et les réponses déjà données en production restent.

## Le lien à essayer avant
https://preprod.lacommandeduminax.com, sur ton téléphone. C'est exactement ce que recevra la production.

## Ce qui change pour les amis
- **Navigation** : trois onglets (Accueil, The Jungles, Jeux), l'accueil avec l'affiche des Jungles et la rangée des jeux, une figurine 3D qui dit des phrases du groupe.
- **Jeux** : Tierlist, Le contrat, La balance et La file (en direct, à distance, sans compte), La course du rat (solo, classement des comptes).
- **Son** : musique d'ambiance et effets, réglage « Son » toujours en haut ou dans le coin des jeux.
- **Apparence** : Clair, Sombre ou Automatique.
- **Figurines** : chacun choisit la sienne (inscription et profil) ; elles s'affichent par leur surnom.
- **The Jungles 2026** : le contenu revu avec toi le 17/12 au soir (19 trophées, « Pire X », « Ta découverte », la pire take de 2025). Écran de question avec la figurine animateur. Récaps en cartes à la fin des nominations et après la cérémonie.

## Point important : le nouveau contenu des Jungles en production
En production, les propositions de 2026 sont **déjà ouvertes** (depuis le 17/12). L'import protégeait une édition ouverte : le contenu revu serait arrivé à moitié (15 nouvelles questions ignorées, 9 anciennes gardées, un thème vide, « 2027 » coupé en deux). Vérifié en rejouant la mise à jour sur une copie de la production d'hier.

Corrigé (PR 51) : aux propositions, l'édition suit le fichier **sans perdre de réponse**.
- Les nouvelles questions arrivent.
- Une question changée ou retirée suit le fichier si personne n'y a encore répondu.
- Une question à laquelle quelqu'un a déjà répondu garde sa forme et reste à sa place (rien n'est effacé).
- Un thème sans question disparaît.

Si des amis ont déjà répondu à d'anciennes questions retirées (par exemple « Cinéma ou streaming ? »), elles restent visibles pour tout le monde. Pendant le lancement, Terminal les affiche sur des lignes qui commencent par « attention » : copie-les à Claude s'il y en a.

## Ce qui doit être vert
| N° | Point | État au 18/12, 12 h |
|---|---|---|
| 1 | Vérifications automatiques, Safari (iPhone) compris, sur la version livrée | **vert** sur la branche de la PR 51 ; Claude revérifie la version finale en préproduction avant de te la donner. Safari était rouge sur `main` depuis l'arrivée du son (18/12 matin) : corrigé. |
| 2 | Parcours complets dans un vrai navigateur (172 tests, téléphone et ordinateur) et une édition complète jusqu'au palmarès | **vert** |
| 3 | Chaque écran regardé à 390 px et sur ordinateur, clair et sombre, visiteur et membre | **vert** (rapport : `docs/qualite/2026-12-18-verification-avant-production.md`) |
| 4 | Changements de la base sans perte | **vert** : 8 migrations, uniquement des ajouts (voir plus bas) |
| 5 | Mise à jour du contenu des Jungles sur une édition ouverte | **vert** après la PR 51 (simulation sur une copie) |
| 6 | Clés YouTube et TMDB en production | **orange** : à poser quand tu veux (partie D du pas-à-pas), sans redéploiement |
| 7 | IPv6 des amis en 4G/5G | **orange** : à confirmer dans le journal de Caddy, inchangé depuis hier |

## Les changements de la base
Le lancement applique les migrations 0010 à 0017 : Tierlist (0010, 0011), Le contrat (0012 à 0015), La balance (0016), La course du rat (0017). Ce sont des tables et des colonnes nouvelles ; aucune donnée existante n'est modifiée ni effacée. Puis l'import met à jour les éditions (voir le point important).

## Le jour J
Sur ton Mac, dans Terminal (partie B du pas-à-pas, étapes 1 à 4) :
```
cd ~/Document/minax-installation && git remote set-url origin https://github.com/kawnano/lacommandeduminax.git && git pull && bash deploy/production.sh
```
- Phrase secrète de la clé de production, puis vérifier que la version affichée commence comme celle donnée par Claude, puis `oui`.
- La dernière ligne doit être : `C'est en ligne : https://lacommandeduminax.com répond.`
- Pas besoin de recréer ton compte ni de redevenir administrateur (étapes 5 et 6) : c'est déjà fait depuis hier.
- Dis à Claude « c'est en ligne ».

Pendant le lancement, Claude ne fusionne rien dans `main` (la version en préproduction ne doit pas changer).

## Risques connus
- **Une version publiée entre-temps** : si la version affichée ne commence pas comme celle donnée par Claude, tape `non` et demande à Claude.
- **Questions déjà répondues** : voir le point important ; rien n'est perdu, au pire une ancienne question reste visible.
- **Musique** : elle ne démarre qu'après un premier toucher (règle des navigateurs), réglable ou coupée par le bouton « Son ».

## Revenir en arrière
- **Une nouvelle version pose problème** : Claude te donne la version d'hier, et tu lances `bash deploy/production.sh <version>` (même déroulé : phrase secrète, vérifier, `oui`). Les données des amis restent ; les nouvelles tables restent vides et inutilisées.
- **En dernier recours** : restaurer la sauvegarde de la nuit (`deploy/RESTAURER.md`, cas 1), seulement par toi.

## Après le lancement
Claude vérifie la production : `/api/sante`, accueil, Jeux, La course du rat, page The Jungles, et regarde avec toi les lignes « attention » s'il y en a eu. Résultat écrit en bas de ce dossier.

## Vérification après le lancement (18/12, 12 h 20)
Production lancée par le PO depuis son Mac le 18/12 vers 12 h 15 (heure de Paris), version `984ffc71`.
- `https://lacommandeduminax.com/api/sante` : `{"statut":"ok"}`.
- Accueil, Jeux, La course du rat, The Jungles, Tierlist, La balance, La file, connexion : réponse 200, sans erreur du serveur dans la page.
- Jeux : les quatre cartes (La balance, Tierlist, La file, La course du rat) sont dans la page envoyée par le serveur.
- Préproduction : toujours en service.
- Reste : les lignes « attention » de l'import, si le PO en a vu ; IPv6 des visiteurs en 4G/5G (journal de Caddy) ; clés YouTube et TMDB.
