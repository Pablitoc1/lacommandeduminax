# 17/12 18h15 · Claude (dev-front) · Portraits : la tête seule, méthode standard

**Fait**
- Retour du PO : découpe « au hasard ». `portraits.mjs` ne découpe plus les images 720 px : il dessine la tête seule du modèle 3D (entre `//@tete` et `//@corps`, la même fonction `tete()` que le logo, reprise de `cuire.mjs`), de trois quarts (angle des figurines), sans ombre au sol, puis la centre dans un carré à l'échelle du logo (`boule[2]`). Plus aucun réglage par personnage. Rendus bruts gardés dans le dossier temporaire (empreinte du modèle).
- Un id hors de `bande.json` est accepté s'il a son `<id>.glsl` (demande du fil profil pour une figurine « base »).
- Rond derrière la tête : centré, rayon 40 % (CSS `img.tl-tete`, anneau de sélection, image à partager).

**Durées (cloud, SwiftShader)** : 30 s à 1 min par tête, 6 min pour le nain (boucles) et le randonneur.

**Pour reprendre** : modèle du nain en cours de refonte dans un autre fil ; après sa fusion, `CHEMIN_CHROMIUM=/opt/pw-browsers/chromium node portraits.mjs nain`.
