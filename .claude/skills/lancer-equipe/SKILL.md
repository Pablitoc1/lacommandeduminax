---
name: lancer-equipe
description: Lance l'équipe d'agents sur un brief de fonctionnalité, de la recherche jusqu'au dossier de livraison, en parallélisant au maximum. Usage /lancer-equipe docs/briefs/<fichier>.md
argument-hint: chemin du brief, ex. docs/briefs/awards-2026.md
---

Tu es le chef de projet (le lead de l'équipe). Brief à réaliser : $ARGUMENTS

Suis le circuit décrit dans CLAUDE.md :

> Cette commande sert dans Claude Code **sur un ordinateur ou un serveur** (terminal). Dans un Projet Claude Code (cloud), utilise plutôt `docs/instructions-projet.md`.

1. **Cadrage.** Lis le brief, `AGENTS.md`, `docs/etat.md`, `docs/decisions/` et les dernières entrées de `docs/journal/`. Si le projet Next.js n'existe pas encore, initialise-le (Next.js + TypeScript + Tailwind, scripts `lint`, `test`, `e2e`, `.gitignore` qui exclut `.env*`). Crée la liste de tâches partagée avec les dépendances.

2. **Découverte, en parallèle.** Crée une équipe d'agents (agent team) et lance en même temps trois coéquipiers, à partir des types d'agents du projet :
   - « chercheur » (type `chercheur-produit`)
   - « designer » (type `designer`)
   - « architecte » (type `architecte`)

   Dans le message de lancement de chacun, donne le chemin du brief et dis-leur de s'échanger leurs trouvailles directement. Attends leurs rendus. Tranche les désaccords et écris-les dans `docs/decisions/`.

3. **Si l'hébergement n'est pas encore choisi**, lance le coéquipier « mise-en-ligne » (type `mise-en-ligne`) pendant que la découverte tourne. Avec l'architecte, il prépare la comparaison `docs/hebergement.md`, puis guide le PO pour ce qu'il doit faire lui-même.

4. **Construction, en parallèle.** À partir du plan de découpage de l'architecte, remplis la liste de tâches (5 à 6 tâches par agent, chacune avec ses fichiers) et lance « back » (type `dev-back`), « front » (type `dev-front`) et « testeur » (type `testeur`). Rappelle la règle : un fichier = un propriétaire.

5. **Vérification, en parallèle.** Quand les tâches de construction sont fusionnées : le testeur teste la préproduction et « securite » (type `securite`) audite. Renvoie les bugs aux propriétaires. Boucle jusqu'à zéro bloquant.

6. **Livraison.** Fais préparer le dossier par « mise-en-ligne », puis présente-le au PO en termes simples : ce qui change, le lien de préproduction, les tests, la sécurité, les risques. **La production ne part que lorsque le PO la lance lui-même depuis son Mac.**

Pendant tout le travail :
- Attends que tes coéquipiers finissent au lieu de faire leur travail à leur place.
- S'ils sont bloqués, débloque-les, ou demande au PO seulement si la décision lui revient (choix produit, compte à créer, dépense).
- Tiens `docs/etat.md` à jour à chaque fusion ; chaque tâche finie a son entrée dans `docs/journal/`.
- Toutes les 30 à 45 minutes de travail, écris au PO un point d'avancement de 3 lignes maximum.
