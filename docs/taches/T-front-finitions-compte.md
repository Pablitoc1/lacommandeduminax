---
responsable: claude (dev front et testeur)
statut: fini (PR 55, 56, 57)
dépend de: T-test-edition-complete (rapport de simulation, PR 52)
branche: claude/project-thread-gi47q5
pr: 55, 56, 57
---
# Corriger le compte et les finitions (rapport de simulation du 16/12)

Points du rapport `docs/qualite/2026-12-16-simulation-complete.md` hors questionnaire, cérémonie, logo et en-tête (d'autres fils les ont).

Fichiers : `src/components/comptes/`, `src/components/ui/`, `src/components/admin/`, `src/components/palmares/`, `src/app/(site)/` (hors `jungles/`), et pour les dates : `db/`, `src/server/`, `src/lib/types.ts`.

Fini quand :
- connexion : le pseudo et le mot de passe restent après une erreur (G2) ; inscription : un seul bouton rouge (G9), « pseudo déjà pris » sous le champ, mot de passe gardé (F16) ;
- profil : passkeys nommées par appareil, avec la date, « cet appareil » reconnu (F15) ; visiteur sans icône d'alerte (F19) ;
- dates des étapes réglées par l'admin et affichées (G4) ; accueil d'un ami avant l'ouverture (G3) ; admin moins risqué (G8) ;
- palmarès et historique (F12, F14) ;
- lint, types et tests passent, rendu vérifié à 390 px.
