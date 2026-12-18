---
responsable: claude (designer)
statut: fini
dépend de: —
branche: claude/project-thread-u4h369
pr: 56
---
# Créer un compte plus simple et plus beau

Demande du PO (18/12) : création de compte améliorée visuellement et simplifiée au maximum, à proposer avant de construire.

Maquette validée par le PO le 18/12 (`docs/decisions/validees/2026-12-18-inscription-un-seul-ecran.md`), construite dans la même PR.

Fichiers : `docs/design/inscription/`, `src/components/comptes/FormulaireInscription.tsx`, `src/components/comptes/SceneFigurine.tsx`, `src/components/comptes/passkey.ts` (`nomDeLaCle`), `src/styles/inscription.css`, `public/bande/entiere/`, `public/bande/tours/`, tests `compte.spec.ts`, `profil.spec.ts`, `nom-de-la-cle.test.ts`.

Reste : `ChoixFigurine.tsx` ne sert plus qu'au profil (sa variante `.serrees` est inutilisée) ; le profil pourra reprendre `SceneFigurine`.
