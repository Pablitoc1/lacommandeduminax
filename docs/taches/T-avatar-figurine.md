---
responsable: claude (dev-back, dev-front)
statut: fini
dépend de: portraits standard (fil « Rendre les portraits de la Tierlist nets »)
branche: claude/project-thread-spzgys
---
# L'avatar devient la figurine

Plus de photo de profil : chaque compte a une figurine (celle de la bande, ou la base neutre), montrée avec le même portrait partout. Préparer la personnalisation sans la construire.

Fichiers : `src/lib/figurines.ts`, `src/lib/types.ts` (`MembreDTO.figurine`), `src/server/figurine.ts`, `src/server/auth/comptes.ts`, `src/server/actions/comptes.ts`, `src/server/simulation/moteur.ts`, lectures des membres (`awards/editions.ts`, `reponses/candidats.ts`, `reponses/recap.ts`), `src/components/ui/Avatar.tsx`, profil, admin, awards, cérémonie, récap, `docs/design/comptoir/figurines/base.glsl`, `public/bande/portraits/base-*.webp`, tests.

Fini quand : aucune photo importée n'est montrée, la base a son portrait standard, chacun choisit sa figurine (inscription et profil, doublons permis), tests verts, rendu vérifié à 390 px.
