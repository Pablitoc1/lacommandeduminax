---
responsable: claude (dev-back, dev-front, testeur)
statut: fini
dépend de: docs/briefs/contrat.md
branche: claude/project-thread-7kxj69
---
# Le contrat

Fichiers : `db/schema/contrat.ts`, `db/migrations/0012_contrat.sql`, `0013_contrat_vise.sql`, `0014_contrat_sans_depart.sql`, `0015_contrat_delai.sql`, `src/lib/contrat.ts`, `src/server/contrat/`, `src/app/(site)/contrat/`, `src/components/contrat/`, `src/components/accueil/WidgetContrat.tsx`, `src/styles/contrat.css`, `tests/unitaires/back/contrat.test.ts`, `tests/navigateur/contrat.spec.ts`. Touchés : l'accueil (widget), le menu (onglet « Contrat »), l'avatar de l'en-tête (tampon « Eu »), la Tierlist (détection des contrats du site), le ménage des fichiers (les preuves sont gardées).

Fini quand : les critères de `docs/briefs/contrat.md` sont couverts (écrire en secret dans la pile, demander quand on veut, accepter, preuve, aveu ou vote, refus d'une mission gênante, retrait par l'admin, tampon, tableau), tests verts, rendu vérifié à 390 px et sans défilement pour jouer.

## Choix par défaut (le PO peut les changer d'un mot)
- Vote de la bande : validé si plus de « validé » que de « pas validé ». Égalité ou aucun vote = pas validé ; le contrat continue s'il reste du temps, sinon il est raté.
- La cible ne répond pas en 24 h : le vote s'ouvre tout seul.
- Le vote se ferme plus tôt si tout le monde a voté.
- Cibles possibles : les comptes venus sur le site dans les 30 derniers jours.
- Refuser une mission gênante : le contrat est annulé et le tueur en reçoit un autre aussitôt.
- Plus de liste de départ (`validees/2026-12-17-contrat-sans-depart-et-affiche.md`) : la pile ne contient que les contrats des membres, tous de la vraie vie. La détection des contrats du site (Tierlist) reste dans le code, sans mission pour l'utiliser.
- Un contrat visé (« Pour qui ? ») qui n'est jamais parti passe avant les autres.
- Délai (`validees/2026-12-17-contrat-delai-et-ecrire.md`) : l'auteur choisit 1, 3, 7, 14 ou 30 jours, 7 par défaut ; le délai part de l'acceptation.
- Sans contrat en cours, l'action principale (rouge) est « Écrire un contrat », « Demander » vient en second.
- Téléphone de hauteur courante (iPhone 14, 390 x 664) avec le contrat : l'affiche des Jungles se resserre (bouton 2025 à gauche, figurine plus petite, consigne retirée quand il y a un bouton) pour que l'accueil tienne sans défiler.
- Tampon « Eu » sur l'avatar pendant 7 jours, dans l'en-tête et sur les pages du contrat.
- Les preuves (photo, vidéo) sont effacées dès que le contrat est tranché.
- Pas de mode simulation : il faut la vraie base, comme la Tierlist.
