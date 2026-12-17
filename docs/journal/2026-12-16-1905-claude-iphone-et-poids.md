# Tests iPhone et budgets de poids des pages

Qui : Claude (testeur). Tâche : `T-qualite-budgets` (reprise de Codex).

Fait :
- `tests/navigateur/budgets.spec.ts` : poids de chaque page publique et connectée au premier affichage (Chromium, 390 px) et vitesse sur un téléphone moyen simulé. Plafonds bloquants, objectif de 300 Ko signalé sans bloquer.
- `tests/navigateur/iphone.spec.ts` : cibles de 44 px, champs de 16 px, zoom permis, menu du bas qui ne cache pas la fin de la page, ni emoji ni défilement de côté sur les pages connectées, rien en boucle en mouvements réduits.
- `tests/navigateur/aide.ts` : création de compte et listes de pages communes.
- Bug trouvé et corrigé (accord du chef) : au téléphone, `pb-10` sur le `<main>` écrasait la marge prévue pour le menu du bas ; remplacé par `main.contenu` dans `src/styles/site.css`.
- Second bug, trouvé par WebKit en CI : un pseudo long élargissait l'accueil (« Salut … » sans retour à la ligne) ; `overflow-wrap:break-word` sur les titres dans `src/styles/site.css`, test avec un pseudo de 30 caractères.
- `docs/qualite/budgets.md` et `docs/qualite/2026-12-16-iphone-et-poids.md` (mesures, allègements proposés).

Pour reprendre :
- Logo retiré de main (PR 36) : pages à 190-214 Ko, plafond descendu à 300 Ko et 60 Ko d'images. Le logo pesait 137 Ko au premier affichage et environ 620 Ko en 20 s : il doit revenir allégé (rapport).
- En session cloud, sans WebKit, les tests iPhone se jouent en Chromium avec un fichier de config local (non versionné) qui reprend `devices["iPhone 14"]` avec `browserName: "chromium"`.
- `T-tests-accueil` reste à faire (le fil DA touche le test du logo dans `accueil.spec.ts`).
