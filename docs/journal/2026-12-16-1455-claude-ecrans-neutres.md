# Écrans du site en version neutre · claude (relais du front)

Demande du PO : avancer sans attendre la DA. Codex étant limité, Claude a pris le relais du front pour cette PR (#17). Codex reprend ces fichiers après la fusion pour y appliquer la DA.

Fait : tous les écrans fonctionnels, branchés sur le contrat (`src/lib/types.ts`), dans un style neutre gris.
- Design system : `src/styles/tokens.css` (toutes les couleurs, polices, rayons, durées), `src/styles/composants.css` (bouton, champ, carte, option, pastille, barre, infobulle), `src/styles/ceremonie.css` (diaporama). Aucune couleur en dur dans les écrans : appliquer la DA = changer ces trois fichiers et quelques composants.
- Accueil et navigation (`src/app/(site)/`, `src/components/site/EnTete.tsx`) : visiteur (créer un compte, se connecter) ou connecté (édition en cours, étape, avancement, bouton qui mène au bon endroit).
- Comptes : `/connexion` (passkey d'abord, mot de passe en secours), `/inscription` (passkey ou mot de passe, champ piège), `/reinitialiser` (jeton lu puis effacé de l'adresse), `/profil` (nom, photo, passkeys, mot de passe de secours, dernière réinitialisation, déconnexion). Rechargement complet après connexion et déconnexion.
- The Jungles (`/jungles`) : une question par écran, enregistrement immédiat, reprise à la première question pas faite (l'adresse suit la question : `?q=<code>`), une barre par thème, Passer, récap modifiable (`?q=recap`). Propositions (membres ou titre libre, avec « déjà proposés » et idées), podium de vote parmi les nommés (pas de vote pour soi), note, mot, choix, choix multiple, membre, moment (texte, photo ou vidéo réduite avant l'envoi). Étape nominations : les nommés.
- Palmarès et historique (`/historique`, `/historique/<id>`), nombre de votes affiché ; l'archive 2025 sans chiffres s'affiche en classement.
- Admin (`/admin`) : étapes avec confirmation (dont « Lancer la cérémonie »), participation (jamais le contenu), comptes (lien de récupération à copier, désactiver, nommer organisateur).
- Diaporama 16:9 (`/ceremonie`, plein écran, sans en-tête) : couverture, thèmes, nommés puis gagnant (ex æquo), moyennes, totaux, réponses. Flèches, espace, clic, F pour le plein écran.
- Tests navigateur : `tests/navigateur/accueil.spec.ts` (accueil, pas d'emoji, pas de défilement horizontal, connexion, page réservée) et `compte.spec.ts` (inscription par mot de passe, profil, déconnexion). Chaque test d'inscription se présente avec sa propre adresse IP (en-tête) : la limite de 5 inscriptions par heure reste active.

Fichiers : src/app/ (hors api/), src/components/, src/styles/, tests/navigateur/, docs/taches/T-front-ecrans-neutres.md.

Vérifié : lint, types, 95 tests unitaires, 5 tests navigateur (Chromium, sur une base PostgreSQL locale), rendu à 390 px de chaque écran en simulation (propositions, vote, nominations, cérémonie).

Pour reprendre :
- Pas encore de recherche dans un catalogue (tâche back `T-back-catalogue`) : on propose un titre libre ou une suggestion. Le champ s'appelle déjà « Chercher ou écrire un titre ».
- Image du palmarès à télécharger : attend `T-back-image-palmares`.
- Le projet « iphone » (WebKit) n'a pas tourné ici : il tourne dans GitHub.
- `src/app/(site)/jungles/aide.ts` (`chargerPropositions`) est une petite action serveur du front qui appelle la lecture `propositions()` pour charger l'aide d'une question à la demande.
