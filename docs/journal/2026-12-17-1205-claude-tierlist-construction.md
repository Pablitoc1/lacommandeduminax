# Tierlist construite pour la préprod

Qui : Claude (dev-back, dev-front, testeur). Tâche `docs/taches/T-tierlist.md`.

## Fait
- Base : tables `tierlist`, `carte_tierlist`, `classement_tierlist` (migration 0010). Une tierlist créée sans compte n'a pas d'auteur ; un classement n'est enregistré que pour un compte (les visiteurs le gardent dans le navigateur).
- Pages : `/tierlist` (liste par rayons, la dernière tierlist de la bande en avant), `/tierlist/creer` (la bande, catalogues déjà branchés, mots libres ; S à D ou Validé à Jamais), `/tierlist/<id>` (classer carte par carte, annuler, passer, déplacer, puis comparer : moyenne, débat, jumeau, opposé, vue d'un ami et plus gros écarts).
- Image à partager : `/api/tierlist/<id>/image?p=…` (PNG signé du pseudo, ou « Tierlist » sans compte). Recherche publique `/api/tierlist/recherche` et relais d'images `/api/tierlist/image` (hôtes du catalogue seulement), avec limites de débit.
- Budgets : exception à 340 Ko pour les deux pages de la Tierlist (`docs/qualite/budgets.md`).

## À savoir pour reprendre
- Pas de mode simulation pour la Tierlist : lancer le site avec `DONNEES=base` et PostgreSQL.
- Classes CSS préfixées `tl-` (les classes globales `.tete` et `.etiquette` de composants.css cassaient l'affichage).
- Ticket « Au comptoir » et lien du menu : fichiers de l'accueil et du site, laissés au fil accueil (demande transmise au chef).
