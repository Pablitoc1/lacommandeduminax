# Musique de Dernier étage branchée

- Le PO a validé la musique « Dernier étage » sur la planche d'écoute (décision `validees/2026-12-18-musique-dernier-etage.md`).
- Partition « etage » ajoutée à `src/components/son/musique.ts` ; `useAmbiance("etage")` dans `SalonEtage` et `EntreeEtage` ; `ambiances.ts` renvoie « etage » pour `/jouer/etage`. Test dans `tests/unitaires/son.test.ts`.
- Le fichier provisoire `docs/design/quiz-paliers/musique/partition-etage.ts.txt` est retiré (la partition vit dans le code).
