# Mettre le site en production · pas-à-pas pour le PO

*Agent mise-en-ligne. Tout se fait sur ton Mac : d'un clic avec le bouton « Mise en production », ou dans l'application Terminal. Aucun assistant ne lance la production : toi seul as la clé.*

Colle chaque ligne grise dans Terminal, puis appuie sur Entrée. Si quelque chose ne ressemble pas à ce qui est écrit, arrête-toi et copie le message à Claude (jamais une clé ni une phrase secrète).

---

## Le bouton « Mise en production » (depuis le 18/12)

Une app sur ton Mac, la sonnette rouge dans le Dock, remplace les lignes de Terminal de la partie B. Elle fait exactement la même chose que `deploy/production.sh`, avec la même clé, qui reste sur ton Mac.

**L'installer, une seule fois** (Terminal, une ligne) :
```
cd ~/Document/minax-installation && git pull && bash deploy/mac/installer-bouton.sh
```
Il finit par « Prêt ». La sonnette apparaît dans le Dock. Installer ne met rien en production.

**S'en servir** : un clic sur la sonnette.
1. Une fenêtre demande la **phrase secrète de la clé de production**.
2. Une fenêtre montre la version à mettre en ligne. Vérifie qu'elle commence comme celle donnée par Claude, puis clique sur **Mettre en ligne** (ou **Annuler** : rien ne change).
3. Attends 1 à 2 minutes. La fenêtre de fin dit **« C'est en ligne »**, avec les lignes « attention » à copier à Claude s'il y en a. En cas d'erreur, clique sur **Copier pour Claude** et colle-le dans le fil.

Le déroulé complet de chaque lancement est gardé dans `~/Library/Logs/minax-production.log`. Pour un retour en arrière à une version précise, utilise Terminal (partie C).

---

## A · La répétition (conseillée la première fois, 5 minutes, rien ne change)

Tu peux la sauter : la partie B demande aussi confirmation avant de changer quoi que ce soit.

1. Va dans la copie du projet et mets-la à jour :
   ```
   cd ~/Document/minax-installation && git pull
   ```
2. Vérifie que ta clé de production est là :
   ```
   ls ~/.ssh/minax-production
   ```
   Il doit réafficher ce chemin. Sinon, dis-le à Claude.
3. Lance la mise en production, **et réponds « non » à la fin** :
   ```
   bash deploy/production.sh
   ```
   - Il demande la **phrase secrète de la clé de production** (celle choisie à l'installation, rien ne s'affiche quand tu tapes).
   - Il affiche deux lignes : `preprod <une longue suite de chiffres et lettres>` et `production aucune`.
   - Il demande « Tape oui pour confirmer » : tape `non`. Il répond « Annulé. Rien n'a changé. »
4. Essaie la commande « administrateur » sur la **préproduction** (remplace `TON_PSEUDO` par ton pseudo de la préproduction) :
   ```
   ssh -t debian@lacommandeduminax.com 'sudo bash -c "cd /srv/minax && read v _ < etat/preprod.version && docker run --rm --network minax_interne -e DATABASE_URL=\$(grep ^DATABASE_URL_MIGRATIONS= secrets/preprod.env | cut -d= -f2-) \$(cat versions/\$v/image_migrations) npm run compte:admin -- TON_PSEUDO"'
   ```
   Le mot de passe de `debian` peut être demandé. Il affiche ton compte et sa date de création, sans rien changer.
5. Vérifie que la `CLE_REPONSES` de **production**, affichée à la fin de l'installation, est dans ton gestionnaire de mots de passe.

Dis à Claude « répétition faite », avec ce que les étapes 3 et 4 ont affiché.

---

## B · Le jour J (10 minutes)

Seulement quand Claude t'a dit que tout est vert dans le dossier de livraison (`docs/livraison/`), et qu'il t'a donné **la version** à mettre en ligne (les 8 premiers caractères suffisent pour comparer).

1. Ouvre une dernière fois https://preprod.lacommandeduminax.com sur ton téléphone.
2. Clique sur la sonnette « Mise en production » dans le Dock (voir plus haut). Sans le bouton, dans Terminal :
   ```
   cd ~/Document/minax-installation && git pull && bash deploy/production.sh
   ```
3. Tape ta phrase secrète. Vérifie que la version affichée commence comme celle donnée par Claude. Si oui, clique sur « Mettre en ligne » (dans Terminal : tape `oui`). Sinon, annule (`non`) et demande à Claude.
4. Attends 1 à 2 minutes. La fin doit dire : `C'est en ligne` (dans Terminal : `C'est en ligne : https://lacommandeduminax.com répond.`).
5. **Tout de suite**, avant de partager le lien : sur ton téléphone, ouvre https://lacommandeduminax.com et crée ton compte (ton pseudo, puis Face ID).
6. Deviens administrateur de la production (remplace `TON_PSEUDO`) :
   ```
   ssh -t debian@lacommandeduminax.com 'sudo bash -c "cd /srv/minax && read v _ < etat/production.version && docker run --rm --network minax_interne -e DATABASE_URL=\$(grep ^DATABASE_URL_MIGRATIONS= secrets/production.env | cut -d= -f2-) \$(cat versions/\$v/image_migrations) npm run compte:admin -- TON_PSEUDO"'
   ```
   Vérifie que la date de création affichée est bien celle de l'instant où tu viens de t'inscrire. Si oui, relance la même ligne en ajoutant ` --oui` juste après `TON_PSEUDO`.
7. Dis à Claude « c'est en ligne ». Il vérifie le site, puis tu peux partager le lien.

À savoir : juste après le premier lancement, la **préproduction** affiche une erreur. C'est prévu : Claude la remet en service dans la foulée. La production n'est pas concernée.

---

## C · Si ça se passe mal

- **Le script s'arrête avec « ERREUR » ou « Attention »** (ou le bouton affiche une erreur) : ne relance rien. Copie tout le texte affiché à Claude (avec le bouton : « Copier pour Claude »). Seule exception : une phrase secrète refusée, tu peux réessayer.
- **Le site marche mais une nouvelle version pose problème** : Claude te donne l'ancienne version, et tu lances :
  ```
  cd ~/Document/minax-installation && bash deploy/production.sh LA_VERSION_DONNEE_PAR_CLAUDE
  ```
  Même déroulé : phrase secrète, vérifier la version, `oui`.
- **Des données abîmées** : restauration de la sauvegarde de la nuit, avec Claude, en suivant `deploy/RESTAURER.md`.

## D · Allumer YouTube et les films (TMDB), après le lancement

Quand tu as la clé (YouTube : clé d'API Google Cloud restreinte à « YouTube Data API v3 » ; TMDB : le « API Read Access Token »), colle cette ligne, puis la clé quand elle est demandée (rien ne s'affiche) :
```
ssh -t debian@lacommandeduminax.com sudo minax-secret production YOUTUBE_CLE
```
Le site de production redémarre en quelques secondes. Refais-le avec `preprod` à la place de `production` pour la préproduction, et avec `TMDB_JETON` à la place de `YOUTUBE_CLE` pour les films et séries.

## Les mises en production suivantes
Seulement la partie B, étapes 1 à 4 et 7.
