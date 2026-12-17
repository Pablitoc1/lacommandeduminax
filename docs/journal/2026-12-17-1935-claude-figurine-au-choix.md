# 17/12 19h35 · Claude (dev-back, dev-front) · Chacun choisit sa figurine

**Fait**
- Choix du PO (`docs/decisions/validees/2026-12-17-figurine-au-choix.md`) : chacun choisit sa figurine, doublons permis, à l'inscription puis dans le profil. Le choix par l'admin (PR 12) est retiré.
- `choisirFigurine` (action du compte connecté) remplace `attribuerFigurine`. Grille commune `src/components/comptes/ChoixFigurine.tsx` : cinq par ligne sans nom à l'inscription, trois par ligne avec les prénoms dans la feuille « Ta figurine » du profil (bouton sur l'avatar).
- Inscription : la base est prise d'office ; la figurine choisie est enregistrée juste après la création du compte (passkey ou mot de passe).

**Fichiers** : `src/server/auth/comptes.ts`, `src/server/actions/comptes.ts`, `src/server/simulation/moteur.ts`, `src/components/comptes/` (`ChoixFigurine`, `Profil`, `FormulaireInscription`), `src/components/admin/Comptes.tsx`, pages profil et admin, `src/styles/site.css`, tests profil, accès et fichiers, `docs/architecture/avatar-figurine.md`.

**Pour reprendre** : la personnalisation (couleurs, accessoires) partira de cette grille ; plan dans `docs/architecture/avatar-figurine.md`.
