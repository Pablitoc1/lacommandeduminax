---
responsable: claude (dev-back, dev-front, testeur)
statut: fini, en préproduction après fusion
dépend de: docs/design/la-file/README.md (maquette), salons de La balance (T-la-balance)
branche: claude/project-thread-jg8x0h
---
# La file (jeu coopératif en temps réel)

Fichiers : `src/lib/file.ts` (règles, types, nuls), `src/server/salons/file/` (moteur en mémoire, service, 100 cartes), `src/server/salons/codes.ts` (codes communs à tous les jeux en direct), `src/app/api/file/` (créer, gestes, flux SSE), `src/app/(site)/jouer/file/` (entrée), `src/components/file/`, `src/styles/file.css` (classes `lf-`), `tests/unitaires/back/file.test.ts`, `tests/navigateur/file.spec.ts`. Touchés : `/jouer/[code]` ouvre le salon de n'importe quel jeu, la carte de La file dans Jeux mène à `/jouer/file`, `ChercherOeuvre` exporté de `Salon.tsx` (réutilisé pour les réponses en affiches), `/jouer/file` dans les pages publiques des tests.

Fini quand : les règles de la maquette sont jouables à distance, tests verts, rendu vérifié à 390 px et sans défilement pour jouer jusqu'à 12 joueurs.

## Comment ça marche
- Même socle que La balance : salon en mémoire, flux SSE par joueur, gestes en POST, jeton d'appareil, sans compte possible. Un code ne sert qu'à un salon, quel que soit le jeu.
- Manche : écrire (ticket secret, réponse mot, membre ou œuvre), ranger (chacun bouge sa tête, « Je suis bien placé »), appel (un ticket toutes les 0,9 s), puis l'hôte passe à la manche suivante.
- Nuls : ceux qui ne sont pas dans la plus longue suite rangée (le moins de têtes à déplacer). Un nul = une patience ; un service parfait en rend une, sans dépasser le départ.
- Fin : « Comptoir fermé » (plus de patience) ou « Service terminé » ; services parfaits, nuls, manches, le nul de la soirée, une pastille par manche.

## Choix par défaut (le PO peut les changer d'un mot)
- Réglages de départ : tickets 1 à 100, 5 manches, 3 patiences, 45 s pour écrire, 90 s pour ranger, réponses écrites et cachées jusqu'à ce que tous valident, les 4 paquets (25 cartes chacun).
- De 2 à 12 joueurs. Arrivé en pleine manche : on joue la suivante. Celui qui part ne bloque pas les autres ; l'hôte peut « Ne plus attendre ».
- Les cartes perso restent dans le salon (pas gardées en base, pas de migration).
- Sur ordinateur : manches jouées à gauche, le gobelin « patron du comptoir » à droite avec sa bulle (« Pas de numéro », « Numéro 42 », le résultat).
