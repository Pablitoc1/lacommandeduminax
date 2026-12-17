# Récap de la bande en story, avec les affiches

- Qui : Claude (dev-back, dev-front), fil « Créer le récap perso façon Wrapped ».
- Fait : la bande 2025 (et toute édition publiée) a sa story, comme « Mon année » : l'année (note, mot), un chapitre et une carte par thème, top, paris, carte globale avec 6 affiches. Lien « Voir le récap » sur `/historique/<id>`.
- Affiches 2025 : à l'import, chaque gagnant d'une question à type unique (artiste, son, série…) devient une œuvre manuelle (`manuel:<type>:<titre>`), liée au résultat ; `resultatsTexte` joint l'œuvre et cherche son affiche une fois (`completerImages`). L'import tourne à chaque déploiement : la préprod se remplit seule.
- Fichiers : `db/importer.ts`, `src/server/awards/editions.ts`, `src/components/recap/bande.ts`, `src/components/recap/Story.tsx`, `src/components/recap/chapitres.ts`, `src/server/recap/image.tsx`, `src/app/recap/bande/[id]/page.tsx`, `src/app/api/editions/[id]/palmares/carte/route.ts`, `src/app/(site)/historique/[id]/page.tsx`, `tests/unitaires/back/editions.test.ts`.
- À savoir : en simulation, l'archive n'a que des textes (cartons de couleur, pas d'affiches) ; les vraies affiches ne se voient qu'en préprod. Les titres « Ta … » des questions deviennent « La … » dans le récap de la bande.
