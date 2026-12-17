# Simulation complète du site (testeur)

Fait : édition 2026 rejouée de zéro sur une copie locale de `main` (commit 3779781) avec une vraie base et 8 comptes, téléphone et ordinateur, de l'arrivée sans compte jusqu'au palmarès, plus la préproduction regardée sans compte depuis le Mac. Aucun code modifié.

Fichiers : `docs/qualite/2026-12-16-simulation-complete.md`, `docs/taches/T-simulation-complete.md`. Captures : `/mnt/project-files/captures/simulation/`.

Pour reprendre :
- Méthode : Node 26 téléchargé dans `/opt/node26` (pas préinstallé), PostgreSQL 16 local, `.env.local` avec DONNEES=base et CATALOGUE_EXTERNE=non, serveur autonome sur `localhost` (pas 127.0.0.1) pour que la passkey virtuelle marche (RP_ID=localhost). Passkey simulée par l'authentificateur virtuel de Chromium (CDP WebAuthn).
- Les catalogues ne sont pas joignables depuis le conteneur : affiches non vérifiées.
- Après une réponse à une œuvre, « Suivant » attend 600 ms (cloche) : un script doit attendre le changement de titre.
- Bugs nets à corriger en premier : connexion qui vide les champs après une erreur (G2), retour du téléphone qui sort du questionnaire (G1), « Voir les 1 autres » (F12).
