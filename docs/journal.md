# Journal de l'équipe (figé le 16/12/2026)

> Ce journal n'est plus mis à jour : une entrée = un fichier dans `docs/journal/`.

Une ligne par tâche terminée : `- AAAA-MM-JJ · agent · ce qui est fait · fichiers touchés`

- 2026-12-16 · le PO · kit de l'équipe installé · CLAUDE.md, .claude/, docs/
- 2026-12-16 · chef de projet · cadrage des Awards 2026 : 6 blocs, rôles et fichiers de la découverte, plan de construction provisoire, 18 questions pour le PO · docs/cadrage/awards-2026.md, docs/decisions.md, docs/journal.md
- 2026-12-16 · chef de projet (thread socle) · socle Next.js 16.5 créé (T0) : TypeScript, Tailwind 4, Drizzle, Vitest, Playwright, serveur autonome, page d'accueil provisoire · package.json, configs racine, src/app/, tests/, scripts/
- 2026-12-16 · mise-en-ligne · plan de mise en ligne (domaines, offre OVHcloud, sauvegardes, protection de la production) et guide pas à pas pour le PO · deploy/PLAN-MISE-EN-LIGNE.md, deploy/GUIDE-PO.md, docs/hebergement.md, docs/dependances.md
- 2026-12-16 · mise-en-ligne · Dockerfile (application + migrations, utilisateur non administrateur) et vérifications automatiques (lint, types, tests unitaires, tests navigateur iPhone/WebKit et ordinateur, construction de l'image) · Dockerfile, .dockerignore, .github/workflows/verifier.yml
- 2026-12-16 · architecte · architecture des Awards 2026 : modèle de données, vote secret, règles d'accès, temps réel, contrat front/back, socle T0, découpage, besoins d'hébergement · docs/architecture/awards-2026.md, docs/journal.md
- 2026-12-16 · architecte · architecture v2 après les réponses du PO et son aperçu « The Jungles 2026 » : questionnaire par thèmes, réponses secrètes modifiables, catalogue d'œuvres, communauté unique, mode présentation · docs/architecture/awards-2026.md, docs/journal.md
