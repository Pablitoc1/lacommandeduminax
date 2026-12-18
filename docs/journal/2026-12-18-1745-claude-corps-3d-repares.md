# Figurines entières en 3D : pièces manquantes et cadrage réparés
- Qui : claude (designer, figurines) · Tâche : retour du PO du 18/12 (« il manque le compagnon, les oreilles du chat sur la tête, la veste du dealer, le torse du gorille ») · PR : à venir
- Fait : les 10 corps de `public/bande/corps/` passés en revue face aux images de `docs/design/comptoir/images/`, la cuisson corrigée, les 10 recuits.
  - Compagnon du randonneur absent : ses matières sont numérotées à part (30 et plus) et le cuiseur ne passait que les matières 1 à 20 ; et le tri par matière écartait toutes les siennes. `cuisson.js` décale le tri pendant qu'il est dessiné (`KO`), `cuire-corps.mjs` passe 48 matières.
  - Albums cousus dans la veste du dealer : matières 20 à 23, seule la 20 passait. Même correction.
  - Rayures du costume du parrain, col du débardeur du gorille, numéro du maillot du coureur : ce n'est que de la couleur, et la simplification ne regardait que le relief et l'ombre. Elle garde maintenant les points là où la couleur change (`couleur` de `cuireTete`, 0 par défaut : le logo ne change pas).
  - Le chat sur la tête du Chat, les oreilles du Coureur et de l'Ours sortaient par le haut du cadre (accueil et profil, même cadrage), les poings du Gorille par les côtés : les corps sont réduits de 10 % autour des pieds (`ECHELLE`), l'ombre reste sous les pieds. Le code de la vitrine n'est pas touché.
  - Tolérance 0,06 → 0,04 et lumière calculée sur 256 passes au lieu de 64 : surfaces moins tachées.
- Fichiers : `docs/design/comptoir/figurines/cuisson.js`, `cuire-corps.mjs`, `LISEZMOI.md`, `public/bande/corps/*.corps`, `src/components/accueil/corps.json`.
- Pour reprendre : un corps pèse maintenant 80 à 120 Ko (65 à 80 avant), chargé seulement à l'affichage d'une figurine. Pour vérifier un corps sans lancer le site : rendre le fichier avec `creerScene` de `src/components/site/tetes3d.ts`, cadre `{ hauteur: 0.02, zoom: 4.85 }`, toile 3 × 4.
