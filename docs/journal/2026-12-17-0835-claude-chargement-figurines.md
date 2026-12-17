# 17/12 8h35 · Claude (designer, dev front, dev back) · Chargements animés, figurine en photo de profil

Tâche : `docs/taches/T-front-interface-usage.md` (lot 3, et la photo de profil demandée par le PO).

## Fait
- `Danse` (`src/components/ui/Danse.tsx`) : une figurine de la bande qui danse, au hasard, après 0,2 s. `Chargement` (toutes les attentes de page) s'en sert ; aussi pendant le chargement des idées, une recherche et l'envoi d'une photo. Figurines réduites à 160 px de haut, ombre retirée : `public/bande/danse/` (5 à 8 Ko).
- Boutons en attente (`aria-busy`) : une tête de la bande sautille à la place de la roue (CSS seul, images chargées seulement à ce moment-là).
- Photo de profil : colonne `compte.figurine` (migration `0007_figurine`), `modifierFigurine` et l'action `changerFigurine`. Une figurine choisie est rendue comme une photo (`photo.url = /bande/figurines/<id>.webp`) : tous les écrans l'affichent sans changement. Choisir une figurine retire la photo envoyée, et inversement. Feuille « Ta photo » dans le profil.

## Fichiers
`src/components/ui/Danse.tsx`, `Chargement.tsx`, `src/components/comptes/Profil.tsx`, `src/components/jungles/champs/ChoixCandidats.tsx`, `ChampsSimples.tsx`, `src/lib/figurines.ts`, `src/server/fichiers/photos.ts`, `src/server/auth/comptes.ts`, `src/server/actions/comptes.ts`, `src/server/simulation/moteur.ts`, `db/schema/commun.ts`, `db/migrations/0007_figurine.sql`, `src/styles/composants.css`, `src/styles/site.css`, `public/bande/danse/`, `public/bande/figurines/`, `tests/unitaires/back/fichiers.test.ts`.

## À savoir
- `src/app/(site)/profil/page.tsx` n'est pas touché (le fil du récap « Mon année » y ajoute une ligne).
- Vidéo : `/mnt/project-files/captures/interface/chargement-figurines.mp4`.
