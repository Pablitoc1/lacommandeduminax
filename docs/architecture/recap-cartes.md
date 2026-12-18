# Récaps en cartes · contrat

Maquette validée par le PO le 18/12 : `docs/design/recap/v3/` (parcours, règles, découpage). Ce fichier fixe ce que les chantiers B à F partagent.

## Les données
- Types : `PaquetDTO`, `CarteDTO`, `TicketDTO` et leurs morceaux dans `src/lib/types.ts` (section « Récaps en cartes »).
- Exemple complet pour construire l'écran sans serveur : `src/lib/cartes/exemple.ts` (`paquetExemple("avant" | "apres" | "tous")`).
- Calcul (chantier C, `src/lib/cartes/`, fonctions pures) : `paquetPerso(r: RecapDTO): PaquetDTO` et `paquetTous(p: PalmaresDTO): PaquetDTO`. Elles remplacent `src/components/recap/chapitres.ts` et `bande.ts`.

## Les pages (chantier E)
- `/recap/<édition>` : mon paquet (connecté, mes réponses). Lu côté serveur par le même chemin que le récap d'aujourd'hui, puis `paquetPerso`.
- `/recap/bande/<édition>` : le paquet de tout le monde (édition publiée). Même accès que le palmarès, puis `paquetTous`.
- Écran de fin des nominations (`src/components/jungles/FinNominations.tsx`, après « Terminer ») : trois cartes en éventail, mène à `/recap/<édition>`.

## Les images et l'export (chantier D)
Toutes les routes répondent par notre serveur, sans service externe. `?tous=1` : le paquet de tout le monde (sinon le mien). `?secrets=1` : montrer mes réponses secrètes (sinon une ligne `secret` est remplacée par un cadenas et « Secret »). Mêmes accès que les pages.

| Route | Réponse |
|---|---|
| `GET /api/editions/<id>/cartes` | JSON `PaquetDTO` de mon récap (écran de fin des nominations, juste après « Terminer ») |
| `GET /api/editions/<id>/cartes/<carteId>/image` | PNG 1080 × 1350 d'une carte (refusé pour une carte `fermee`) |
| `GET /api/editions/<id>/cartes/ticket/image` | PNG 1080 de large, aussi long que le ticket |
| `GET /api/editions/<id>/cartes/toutes` | .zip : toutes les cartes et le ticket |
| `GET /api/editions/<id>/cartes/pdf` | PDF : une page par carte, puis le ticket |

Au téléphone, Partager récupère le PNG et ouvre la feuille de partage (`navigator.share` avec le fichier) ; sinon, il télécharge.

## Règles communes
- Jamais un vote. Avant la cérémonie, seulement mes choix ; la carte « suite » est `fermee`.
- Après la cérémonie, « autres » (`nouvelle`) arrive face cachée ; toutes les autres cartes arrivent retournées.
- Le titre d'une carte ne répète ni l'année ni l'édition : elles sont en haut de la carte (The Jungles, tampon, année) une seule fois.
- Le mot « paris » n'existe pas : « Prédictions ». Jamais « la bande » dans un texte visible.
- Images partagées et cartes restent claires en mode sombre (couleurs des awards).
