---
responsable: claude (designer, dev-back, dev-front, testeur)
statut: fini
dépend de: —
branche: claude/project-thread-1obamw
pr:
---
# Récap perso « Mon année » façon Wrapped

Fichiers : `docs/design/recap/`, `src/lib/types.ts` (RecapDTO), `src/server/regles/recap.ts`, `src/server/reponses/recap.ts`, `src/server/reponses/recap-prive.ts`, `src/server/lecture/recap.ts`, `src/server/recap/image.tsx`, `src/app/api/editions/[id]/recap/image/`, `src/app/recap/[id]/`, `src/components/recap/`, `src/styles/recap.css`, `src/styles/recap-profil.css`, `db/schema/awards.ts` (recap_prive) et sa migration, simulation, tests.

Fini quand : la maquette est validée par le PO, le récap se lit en story dès les propositions, s'enrichit après les nominations et le palmarès, reste dans le profil, se télécharge en image, et chacun ne voit que le sien.

Fait le 17/12 : tout ce qui précède (décision `validees/2026-12-17-recap-mon-annee.md`).
