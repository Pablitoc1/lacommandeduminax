# Comptes de test sur la préproduction (testeur)

17/12/2026, 11 h 20 (heure de Paris). Demande du PO : que Claude puisse tester la préproduction dans tous les sens, avec et sans compte.

## Fait
- Comptes `claude-test` et `claude-admin` créés sur la préproduction par l'inscription normale (mot de passe), depuis le navigateur intégré de l'app Claude sur le Mac du PO. Mots de passe dans la mémoire privée du Projet, jamais dans le dépôt.
- Vérifié : ces comptes n'existent pas en production (bases séparées) ; en préproduction ils comptent comme tout membre ; « Désactiver le compte » dans l'admin les retire de la participation et efface leurs réponses en cours.
- Essai réel : recherche YouTube « squeezie » dans Brainrot de l'année (OK, clé en service), parcours visiteur (OK), connexion par mot de passe, question à 390 px.

## Fichiers
- `docs/qualite/tester-la-preprod.md` (nouveau, guide permanent)
- `docs/qualite/2026-12-17-essai-preprod.md` (rapport : 1 gênant, 4 détails, 1 question produit)

## Pour reprendre
- `claude-admin` est encore un simple membre. Organisateur : 2 clics du PO dans Admin > Comptes. Administrateur : commande `compte:admin` sur le serveur, par le PO.
- G1 (retour à la page demandée après connexion) et les détails D1 à D4 sont pour dev-front.
