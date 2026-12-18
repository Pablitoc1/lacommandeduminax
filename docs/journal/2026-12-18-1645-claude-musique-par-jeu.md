# 18/12, 16 h 45 · Claude · une musique par jeu

**Fait** : `src/components/son/musique.ts` (sept partitions, nouveaux instruments vibraphone et petite console, basse pincée, arpèges, basse par croche, bord de caisse, vinyle réglable), `ambiances.ts` (une ambiance par jeu), `useAmbiance.ts` (un salon impose la sienne : `Salon.tsx` balance, `SalonFile.tsx` file), `CourseDuRat.tsx` (musique baissée en pause et à la fin). Tests : `tests/unitaires/son.test.ts`. Planche d'écoute mise à jour. Décision : `docs/decisions/validees/2026-12-18-une-musique-par-jeu.md`.

**Pour un nouveau jeu** : ajouter une partition dans `PARTITIONS`, son adresse dans `ambiancePour`, ou `useAmbiance("…")` si l'adresse est partagée.
