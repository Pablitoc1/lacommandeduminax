# 17/12, 22 h 45 · Le contrat : sans contrats de départ, nouvelle affiche

**Qui** : Claude (dev-back, dev-front, designer, testeur).

**Fait** : retours du PO. Liste de départ supprimée (`depart.ts`), contrats de départ retirés en base (migration 0014, leurs contrats ouverts annulés). Le nombre affiché est celui des contrats qu'on peut tirer ; à zéro, « Écrire un contrat » devient l'action principale. Nouvelle affiche : parrain en grand, enveloppes scellées, photo de la cible cerclée de rouge, délai dans un rond, sceau. Textes d'explication retirés. Widget d'accueil en petite affiche sombre.

**Fichiers** : `src/server/contrat/service.ts`, `src/lib/contrat.ts`, `src/components/contrat/` (Carte, Bureau, Ecrire), `src/components/accueil/WidgetContrat.tsx`, `src/app/(site)/contrat/page.tsx`, `src/styles/contrat.css`, `src/styles/accueil.css`, `db/migrations/0014_contrat_sans_depart.sql`, tests du contrat.

**À savoir pour reprendre** : captures dans `/mnt/project-files/captures/contrat/v2/`. Décision : `docs/decisions/validees/2026-12-17-contrat-sans-depart-et-affiche.md`.
