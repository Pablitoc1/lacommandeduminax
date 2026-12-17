# Figurine du nain, version plus riche (PR 10)

**Fait** : à la demande du PO, le nain devient petit et trapu (jambes très courtes, tunique en tonneau, grosse tête posée bas, agrandie de 8 %), joues rondes rosées, fossettes sur les joues (deuxième demande du PO : pas aux coins de la bouche), foulard rose noué et fleur à la boutonnière, broderie dorée, boutons, bourse, bottes à revers. Images recalculées : `images/nain|tete-nain|tour-nain.webp`, logo `public/bande/nain.tete` (51 Ko) et empreinte `src/components/site/bande.json`, et les images du nain dans `public/bande/figurines/`, `tetes/`, `danse/` (mêmes recettes qu'avant : tête 176 px qualité 72, 96 px qualité 62, figurine sans ombre de 160 px de haut).

**Fichiers** : `docs/design/comptoir/figurines/nain.glsl`, `bande.json` (cadrage `tete` et `boule` du nain), `figurine.mjs` et `cuire.mjs` (rendu logiciel hors Mac, `CHEMIN_CHROMIUM`), les images ci-dessus, `docs/decisions/validees/2026-12-17-figurine-nain-v2.md`, `docs/taches/T-design-figurine-nain.md`.

**Pour reprendre** :
- Dans `nain.glsl`, la tête est dessinée dans un repère `t` (centre 1,13, échelle `HS`) : les mesures du visage restent celles du modèle commun (tête centrée à 1,36).
- En session cloud, SwiftShader n'utilise qu'un cœur : `figurine.mjs calculer` prend environ 2 h. Le découper en 4 Chromium en parallèle (image principale, puis 3 × 8 vues du tour) le ramène à environ 50 min. `cuire.mjs nain` : 9 min.
- Le portrait de la Tierlist n'est pas refait ici : `node portraits.mjs nain` une fois le fil des portraits fusionné.
- Le nain n'a pas de phrase à l'accueil, donc pas de `.corps`.

## Correction après fusion (PR 17)
- **Logo noir** : `cuire.mjs` lancé en rendu logiciel (SwiftShader) a donné une lumière NaN sur 228 points des oreilles du nain ; `emballer` prend le maximum de toutes les lumières, donc toute la tête est devenue noire. `emballer` (repris aussi par `cuire-corps.mjs`) remplace désormais toute valeur invalide par la moyenne des points voisins. Vérifier après chaque cuisson que l'en-tête du fichier n'a pas de NaN (octets 12 à 16).
- **Ancienne tête dans l'avatar, le profil, la Tierlist** : depuis les PR 11 à 13, ils montrent les portraits (`public/bande/portraits/`), à refaire avec `portraits.mjs nain`. Et `/bande/*` est servi « immutable » pour un an : une image refaite gardait la même adresse, donc restait l'ancienne dans les téléphones. `next.config.ts` calcule maintenant à la construction une empreinte des portraits, figurines, têtes et danses (`process.env.BANDE_VERSION`), ajoutée en `?v=` par `imageBande()` et `portraitFigurine()` (`src/lib/figurines.ts`). Les lectures sur le disque enlèvent ce `?v=` (`sansVersion`).
