# 17/12 9h25 · Extraits : aussi pour les idées de l'équipe

Constat du PO sur la préprod : pas de bouton lecture sur les pochettes des « Idées ». Ces idées sont des suggestions de l'équipe (`manuel:son:…`), sans extrait connu : le bouton n'apparaissait que pour les fiches Deezer.

Correction : le bouton s'affiche sur toute la musique ; au moment d'écouter, le serveur rattache la suggestion à sa fiche Deezer, par son lien deezer.com s'il est connu, sinon par une recherche sur le titre (même méthode que pour son image). Le rattachement est gardé en mémoire, rien n'est écrit en base.

Fichiers : `src/server/catalogue/extraits.ts`, `src/components/ui/Extrait.tsx`, `src/app/api/catalogue/extrait/route.ts`, `tests/unitaires/back/extraits.test.ts`. `jungles.css` et les écrans de question n'ont pas été touchés (fil interface).
