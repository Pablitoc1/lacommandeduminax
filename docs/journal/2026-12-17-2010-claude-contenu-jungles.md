# 17/12 20h10 · Claude · Contenu de The Jungles 2026

**Fait** : atelier avec le PO, thème par thème (décision `2026-12-17-contenu-jungles-2026.md`), puis le fichier `db/editions/2026-the-jungles.json` réécrit : titres courts, un trophée « pire » par type d'œuvre, nouvelles questions, suggestions refaites avec les sorties réelles de 2026 (classements Spotify France, box-office, Game Awards, meilleures ventes de livres).

**Pire take de 2025** : question `take` à options, à l'étape du vote. Les options peuvent citer la bande (« {gobelin} ») : le serveur montre et enregistre le prénom (`optionsAffichees`, `questionsEdition`). Avec cette question, la diapo de fin « Les prédictions de l'an dernier » disparaît (doublon).

**Fichiers** : `db/editions/2026-the-jungles.json`, `src/server/awards/editions.ts`, `src/server/reponses/service.ts`, `src/server/simulation/donnees.ts` et `moteur.ts` (l'étape de chaque question est maintenant lue dans le fichier), `src/components/recap/chapitres.ts` (récap avec les nouvelles questions), tests unitaires et navigateur.

**À savoir** : le contenu n'a plus de question « membre » ni de cases à choix multiple. Leurs règles restent testées grâce à `tests/unitaires/back/edition-de-test.ts`, qui ajoute deux questions de test au fichier 2026. L'import ne change la structure d'une question que si l'édition est encore en préparation : en préprod et en prod, l'édition 2026 doit l'être.

**Cérémonie** : les libellés des barres (totaux) passent sur deux lignes au lieu d'être coupés, pour les phrases de la pire take (`src/components/ceremonie/Diaporama.tsx`, `src/styles/ceremonie.css`). Captures : `/mnt/project-files/captures/contenu-jungles/`.
