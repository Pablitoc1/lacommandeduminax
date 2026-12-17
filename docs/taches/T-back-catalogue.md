---
responsable: claude (dev-back)
statut: faite
dépend de: T-back-base-acces
branche: claude/project-thread-kt366q
pr: (voir la PR « Catalogues d'œuvres »)
---
# Catalogue d'œuvres (B5)

Fichiers : src/server/catalogue/, src/app/api/catalogue/, src/server/lecture/catalogue.ts, db/schema/catalogue.ts (colonnes `image`, `cherche_le`), src/components/jungles/champs/ChoixCandidats.tsx (branchement de la recherche, repris de Codex).

Fini quand : recherche d'œuvres via notre serveur, avec affiches, texte libre en secours.

Fait le 16/12 : Deezer, AniList, Steam, Open Library branchés (décision `validees/2026-12-16-sources-du-catalogue.md`). TMDB prêt, éteint tant que `TMDB_JETON` n'est pas posé.

Reste : TMDB (compte du PO), extraits audio Deezer pour la cérémonie.
