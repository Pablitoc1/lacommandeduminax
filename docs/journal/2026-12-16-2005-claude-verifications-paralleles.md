# Vérifications plus rapides : tout en parallèle

Qui : Claude (mise en ligne). Demande du chef après le message du PO sur la lenteur des tests.

Fait : `.github/workflows/verifier.yml` découpé en jobs parallèles : lint et types, tests unitaires, tests navigateur Chromium, tests navigateur Safari (iPhone), image Docker. Caches du navigateur Playwright et de la construction Next.js. Avant : un seul job d'environ 3 min 15 (plus en cas d'échec, les étapes s'enchaînaient) ; attendu : environ 2 min, la durée du job navigateur le plus long.

Pas fait : rendre Safari non bloquant pour la fusion dans `main` (proposé par le chef) : le mode automatique l'a refusé, la question est posée au PO.
