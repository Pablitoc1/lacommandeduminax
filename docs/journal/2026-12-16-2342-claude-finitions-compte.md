# Corriger le compte et les finitions (rapport de simulation)

Claude, dev front et testeur. Tâche : `docs/taches/T-front-finitions-compte.md`.

## Fait
- PR 55 : connexion et inscription gardent ce qui est tapé après une erreur (G2, F16) ; un seul bouton rouge quand on choisit le mot de passe (G9) ; passkeys nommées par appareil, avec leur date, « cet appareil » reconnu par un identifiant retenu dans le navigateur (F15) ; « Connecte-toi » sans alerte (F19).
- PR 56 : dates prévues de chaque étape et lien de la cérémonie, réglés dans l'admin (migration `0006_calendrier`), affichés à l'accueil (G4) ; ami inscrit avant l'ouverture : nom de l'édition et date d'ouverture, sans les questions (G3) ; étape suivante en bas de l'admin, retour possible des nominations aux propositions (G8).
- PR 57 : palmarès avec le gagnant en grand, « 2 fois 1er » seulement sur les égalités départagées, « Voir le suivant » (F12) ; 2025 sans faux classement (F14) ; image du palmarès aux couleurs des awards (F13, en partie) ; date de la cérémonie dans l'historique.

## Fichiers
`src/components/comptes/`, `src/components/ui/Erreur.tsx`, `src/components/admin/Phases.tsx`, `src/components/palmares/Palmares.tsx`, `src/components/dates.ts`, `src/components/libelles.ts`, `src/styles/palmares.css`, `src/server/` (calendrier, retour de phase), `db/migrations/0006_calendrier.sql`, `src/lib/types.ts` (`CalendrierDTO`, `AnnonceEditionDTO`, `passkeys[].creeLe`).

## À savoir pour reprendre
- Les dates sont lues et écrites à l'heure de Paris (`src/components/dates.ts`), pareil serveur et navigateur.
- La règle « seul l'admin voit l'édition en préparation » est intacte : l'ami ne reçoit que `annonceEdition()`.
- Non fait ici (autres fils) : /jungles (G11 page presque vide après le palmarès, consigne non datée), cérémonie, logo, accueil visiteur (G10, fil de la page d'accueil).
- Image du palmarès : les espaces irréguliers entre les mots viennent de la police Geist du moteur d'image ; Geologica n'existe qu'en woff2, que ce moteur ne lit pas.
- Captures avant/après : `/mnt/project-files/captures/finitions-compte/`.
