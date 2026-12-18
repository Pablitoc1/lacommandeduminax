# 18/12 3 h · dev-back · récaps en cartes, chantier D (images et export)

## Fait
- Images des cartes faites par notre serveur, mêmes couleurs, polices et mise en page que la maquette : une carte en PNG 1080 × 1350, le ticket en PNG 1080 de large aussi long qu'il faut (`src/server/cartes/rendu.tsx`).
- Export : .zip de toutes les cartes ouvertes et du ticket (fflate), PDF une page par carte puis le ticket (pdf-lib) (`src/server/cartes/export.ts`).
- Routes : `GET /api/editions/<id>/cartes/<carte>/image` (`ticket` compris), `…/cartes/toutes`, `…/cartes/pdf`, avec `?tous=1` et `?secrets=1`. Mêmes droits que les pages (`recap`, `palmares` publié). « La suite » refusée.
- Réponses secrètes cachées par défaut : `sansSecrets` (`src/lib/cartes/secrets.ts`, pur) remplace chaque réponse secrète par « Secret », sans affiche ni marque, sur les cartes et le ticket (qui ne dit pas non plus combien il y en avait).
- Polices en TTF dans `src/server/cartes/polices/` (le moteur d'image ne lit pas le woff2), copiées dans la version autonome par `outputFileTracingIncludes` (`next.config.ts`).
- Bibliothèques ajoutées : fflate 0.8.4, pdf-lib 1.17.1 (MIT, dans notre code, aucun service externe).
- Tests : `tests/unitaires/cartes-images.test.ts` (tailles, zip, PDF, secrets).

## À savoir
- Le moteur d'image est très lent avec `overflow: hidden` et les ombres floues : le ticket passait de 2 s à 16 s, l'éventail de 0,6 s à 5 s. Les textes sont coupés en caractères (`texteSur`) à la place.
- Temps mesurés en local (mode dev) : une carte 0,6 à 1 s, le ticket 2 à 4 s, le zip ou le PDF d'un récap complet environ 15 s. Piste si c'est trop long : garder les PNG en mémoire quelques minutes.
- Les tests navigateur de l'export (`tests/navigateur/recap-cartes.spec.ts`, en attente) dépendent du bouton « Voir mes cartes » de l'écran de fin (chantier E).
