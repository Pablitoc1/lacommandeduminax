# La cloche est branchée dans les awards

Qui : Claude (DA et interface). Tâche : T-da-awards.

Fait :
- Proposer : les choix se posent sur l'assiette, on les touche pour les retirer, la cloche se ferme en passant à la suite.
- Voter : une ligne par nommé, le rang à droite, la petite cloche près du titre.
- Cérémonie : les nommés, puis une place à la fois, cachée puis découverte. Un ex æquo ne s'annonce qu'une fois la cloche levée. Les points restent au palmarès.
- Au passage : à 360 px, les dix icônes de thème dépassaient de l'écran, c'est corrigé.

Fichiers : src/styles/{awards,ceremonie}.css, src/components/{awards,jungles,ceremonie}/, public/awards/, src/app/(site)/{jungles,historique/[id]}/page.tsx, src/app/ceremonie/page.tsx, tests/unitaires/diapos.test.ts.

À savoir :
- Une page des awards s'enveloppe dans `<div className="awards">` : tout l'écran devient jaune, menu compris.
- Poids : 14 Ko pour les deux images au téléphone, 39 Ko pour la cérémonie.
- Le podium en un par un allonge le diaporama : 132 écrans en simulation. Voir `a-trancher/2026-12-16-duree-ceremonie-mode-court.md`.
- Vérifié sur la simulation, Chromium et WebKit, de 360 à 1440 px : 448 contrôles sans échec (débordement, cibles de 44 px, contraste, images, rien d'externe, mouvements réduits).
