# 17/12, 21 h 25 · Le contrat : écrire sans thème, viser quelqu'un

**Qui** : Claude (dev-back, dev-front, testeur).

**Fait** : à la demande du PO, l'écran d'écriture n'a plus de choix de sorte ; on écrit la mission et on choisit « Au hasard » ou un membre. Colonne `mission_contrat.cible_id` (migration 0013). Le tirage prend d'abord un contrat visé jamais parti, avec sa cible. La pile admin affiche « pour X ».

**Fichiers** : `db/schema/contrat.ts`, `db/migrations/0013_contrat_vise.sql`, `src/server/contrat/service.ts`, `src/server/contrat/lecture.ts`, `src/lib/contrat.ts`, `src/components/contrat/Ecrire.tsx`, `src/components/contrat/Pile.tsx`, `src/app/(site)/contrat/ecrire/page.tsx`, `src/styles/contrat.css`, tests du contrat.

**À savoir pour reprendre** : décision dans `docs/decisions/validees/2026-12-17-contrat-ecrire-vise.md`. Écran vérifié sans défiler à 375×667 et 390×844 avec 9 membres.
