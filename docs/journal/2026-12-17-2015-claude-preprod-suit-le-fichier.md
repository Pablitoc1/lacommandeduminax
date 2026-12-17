# 17/12 20h15 · Claude · La préprod suit toujours le fichier d'édition

**Constat** : après la PR 14, l'import en préprod a refusé les nouvelles questions (édition déjà ouverte), d'où un mélange d'anciennes et de nouvelles questions. Le test Safari « cibles de 44 px » a aussi vu la piste à 9 thèmes trop étroite.

**Fait** (PR 15) : `importerEdition(..., { recommencerSiOuverte })`, activé par `db/scripts/importer.ts` quand `NOM_ENVIRONNEMENT=preproduction` : si la forme change, l'édition repart en préparation, réponses de test effacées (choix du PO). Zone de toucher de la piste élargie à 44 px (`src/styles/jungles.css`).

**À savoir** : après la mise en préprod, l'édition 2026 y est en préparation. Pour tester les propositions, l'admin doit les rouvrir. L'échec Safari de `accueil.spec.ts` (hauteur de l'affiche) existait déjà avant.
