# T-extraits-musicaux · Écouter un extrait avant de proposer

- Responsable : Claude (dev-front et dev-back)
- Statut : fait (PR en cours de fusion)
- Demande : le PO, 16/12 23h42 (« oui go sur musique »)

## Ce qui est fait
- Bouton lecture sur chaque pochette de musique (son, album, artiste) : 30 s d'extrait Deezer.
- Choisir un artiste fait entendre son titre le plus connu (top Deezer). Un album joue son titre le plus écouté.
- Un seul son à la fois, rien sans geste, barre « en cours » avec un bouton pour couper. Le son s'arrête en changeant de question.
- Les extraits passent par notre serveur (`/api/catalogue/extrait`), réservé aux membres connectés, jamais stockés (adresse Deezer gardée 10 min en mémoire).

## Réutiliser
`src/components/ui/lecteur.ts` (`jouer`, `ecouter`, `arreter`, `useLecture`) et `src/components/ui/Extrait.tsx` (`morceauDe`, `BoutonExtrait`, `BarreLecture`).

## Reste
- Films, séries, jeux : pas de source d'extraits sans nouveau service (hors périmètre).
- Vérifier sur la préprod que Deezer répond depuis le serveur (injoignable depuis la session de dev).
