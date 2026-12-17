# Tester la préproduction

Adresse : https://preprod.lacommandeduminax.com (mise à jour à chaque fusion dans `main`).

## Par où passer
- **Le navigateur intégré de l'app Claude, sur le Mac du PO.** C'est le seul chemin qui marche pour un assistant : le conteneur cloud et la machine virtuelle du Mac sont refusés par le proxy (domaine hors liste).
- Ce navigateur garde ses sessions d'une fois sur l'autre. Avant de changer de compte : **Mon profil > Se déconnecter**. En fin de test, se déconnecter pour laisser le navigateur neutre.
- Téléphone : régler la fenêtre à 390 × 844 (puis revenir au réglage ordinateur à la fin).
- Le contenu des pages arrive après l'animation de chargement : attendre 3 à 4 secondes avant de lire la page ou de faire une capture.

## Les comptes de test
| Pseudo | Rôle | Sert à |
|---|---|---|
| `claude-test` | membre simple | parcours d'un ami : propositions, vote, récap, profil |
| `claude-admin` | membre simple, à faire passer organisateur ou administrateur (voir plus bas) | écrans d'organisation |

- Créés le 17/12/2026 par l'inscription normale, avec un mot de passe (pas de passkey : le navigateur intégré ne peut pas en garder une).
- **Les mots de passe ne sont pas dans le dépôt.** Ils sont dans la mémoire privée du Projet Claude (`comptes-de-test-preprod.md`).
- Sans compte : se déconnecter, puis parcourir le site comme un visiteur.

### Donner plus de droits à `claude-admin`
- **Organisateur** (suffit pour voir les comptes, la participation et retirer une proposition hors sujet) : le PO, connecté, ouvre **Admin > Comptes**, choisit `claude-admin`, puis **Nommer organisateur**. Rien à faire sur le serveur.
- **Administrateur** (changer d'étape, lancer la cérémonie) : seulement par la commande `compte:admin` sur le serveur, lancée par le PO depuis son Mac (`deploy/MISE-EN-PRODUCTION.md`, étape 4, avec `--oui` à la fin et le pseudo `claude-admin`). Attention : changer d'étape en préproduction change aussi ce que voit le PO.

## Ces comptes faussent-ils les résultats ?
- **En production : non.** La préproduction et la production ont deux bases séparées (`deploy/compose.yml`, `deploy/postgres/initialiser.sh`). Ces comptes n'existent pas en production.
- **En préproduction : oui, comme n'importe quel compte.** Chaque compte inscrit devient membre : il apparaît dans la participation (anneaux de l'admin), dans les choix des questions « membre », et ses propositions et votes comptent.
- Pour ne pas gêner les essais du PO : retirer ce qu'on a proposé à la fin d'un test, ne pas voter « pour de vrai ».
- Pour les sortir complètement : **Admin > Comptes > Désactiver le compte**. Le compte disparaît de la participation et ses réponses des éditions en cours sont effacées (`changerActivation`, `src/server/auth/comptes.ts`). On peut le réactiver plus tard.

## Parcours à rejouer
1. **Visiteur** : accueil, puis `/jungles`, `/historique`, `/profil`, `/admin`, `/ceremonie` doivent demander la connexion sans erreur.
2. **Membre** (`claude-test`) : une question à œuvres (recherche, ajout, retrait), une question YouTube (`/jungles?q=c-brainrot`, chercher « squeezie », coller un lien de chaîne), photo de profil, déconnexion.
3. **Organisation** (`claude-admin`, une fois organisateur) : participation, retrait d'une proposition hors sujet.
4. À 390 px et en ordinateur.

Rapports d'essais : `docs/qualite/AAAA-MM-JJ-…md`.
