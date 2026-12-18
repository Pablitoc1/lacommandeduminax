---
responsable: claude (dev-back, dev-front, testeur)
statut: fini, en préproduction après fusion
dépend de: docs/decisions/validees/2026-12-18-garder-parties-et-temps.md
branche: claude/project-thread-3iqja3
---
# Activité : parties jouées et temps passé

Fichiers : `db/schema/activite.ts` et `db/migrations/0018_activite.sql` (tables `partie`, `partie_joueur`, `temps_passe`), `src/lib/activite.ts` (parties du site, constantes), `src/server/activite/` (`service.ts` : `noterPartie`, `enregistrerPartie`, `rangs`, `ajouterTemps`, `ecrireTemps` ; `temps.ts`), `src/app/api/temps/route.ts`, `src/components/site/TempsPasse.tsx` (dans `src/app/layout.tsx`). Branchés : La course du rat (`src/server/course-du-rat/actions.ts`, avec et sans compte), La balance (`src/server/salons/moteur.ts`), La file (`src/server/salons/file/moteur.ts`) et le nain (`src/server/salons/nain/moteur.ts`), chacun par sa fonction `noterFin`. Tests : `tests/unitaires/back/activite.test.ts`, `tests/unitaires/back/activite-salons.test.ts`, `tests/navigateur/temps-passe.spec.ts`.

Fini quand : toutes les parties de tous les jeux sont gardées, le temps passé des comptes aussi, sans rien ralentir. Rien de visible.

## Comment ça marche
- Un jeu appelle `noterPartie({ jeu, debut, reglages, resultat, joueurs })` à la fin d'une partie. L'écriture part sans être attendue (le jeu ne ralentit jamais) ; une erreur de base est notée dans le journal du serveur et n'arrête rien. Rien en mode simulation.
- Un nouveau jeu : l'ajouter à `JEUX` (`src/server/activite/service.ts`), puis appeler `noterPartie` là où sa partie se termine. `rangs(scores)` donne les rangs avec ex æquo.
- Temps passé : la page (compte connecté) envoie une fois par minute les secondes passées par partie du site, seulement page visible et avec un geste depuis moins de 10 minutes, plus un dernier envoi quand on quitte la page. Rien au chargement. Un visiteur sans compte reçoit `suivre: false` et n'envoie plus (nouvel essai au plus toutes les 5 minutes, au changement de page). Le serveur additionne en mémoire et écrit tout en une requête par minute ; au pire une minute perdue quand le serveur redémarre.
- Gardé : le compte, le jour (heure de Paris), la partie du site (`ZONES`), les secondes. Aucune adresse IP, aucune page précise.

## Mesures (18/12, base PostgreSQL locale, serveur construit)
- Une partie de 8 joueurs : 3,7 ms (95 % sous 6,4 ms), hors du chemin du jeu.
- Temps passé de 50 comptes sur 3 parties du site, en une requête : 6,6 ms par minute.
- Un envoi de présence : 5 ms de réponse (le point de contrôle `/api/sante` : 3 ms). Un compte : un envoi par minute.
- Page : moins de 1 Ko compressé ajouté ; rien ne part pendant le chargement.
- Vitesse ressentie (téléphone moyen simulé, 15 pages, deux passages de chaque) : plus grand élément 890 ms en moyenne avant, 904 ms après ; blocage 115 ms avant, 116 ms après ; décalages identiques. Écarts dans le bruit de la mesure.
- Place en base : environ 2 à 3 Ko par partie, une ligne par compte, jour et partie du site pour le temps : quelques dizaines de Mo par an au plus.

## Ce qui est noté par jeu
- La balance : réglages, manches jouées et prévues, score, rang et gagnant de chacun ; une partie arrêtée par l'hôte en pleine manche est notée `interrompue`.
- La file (en équipe) : issue (`termine`, `ferme` ou `interrompue` faute de joueurs), manches, manches parfaites, patience restante, nuls de chacun ; gagnant = toute l'équipe si le service est terminé.
- Le nain : questions jouées, bonnes réponses de chacun, score, rang, gagnant ; celui qui part en pleine partie la perd (`abandon`). Jamais les questions ni les réponses.
- La course du rat : magot, billets, record (comptes) ; une course sans compte est notée « Sans compte ».
- Un salon fermé parce que tout le monde est parti en pleine partie n'est pas noté.
