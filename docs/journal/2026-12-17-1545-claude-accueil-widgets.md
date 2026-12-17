# 17/12 15h45 · Claude (dev-front) · Accueil en widgets

**Fait**
- Accueil : « Au comptoir » supprimé. Deux widgets : l'affiche des Jungles et la Tierlist (ardoise, la bande qui attend, « Classer » sur la tierlist de la bande, sinon « Créer »). Côte à côte à partir de 1024 px, à la hauteur de l'écran ; l'un sous l'autre en dessous. À 390 px, les deux tiennent au-dessus du menu du bas.
- Affiche : l'année sur son étiquette, et à côté un petit bouton vers l'édition d'avant (`editionPassee` : une seule = son palmarès, plusieurs = `/historique`). Aussi sur `/jungles` quand l'affiche s'y montre. Au téléphone, les trois temps en ligne.
- Figurine : entière, bulle au-dessus dans une place réservée (ne cache plus la tête, rien de coupé), balancement réduit (0,09 rad sur 9 s au lieu de 0,38 sur 5,2 s), plus d'entrée en glissé, taille de la toile relue sur sa boîte à chaque dessin.
- Menu : Accueil, Jungles, Tierlist, Admin. L'onglet Jungles reste allumé sur `/historique` et `/recap/bande`.
- Tests : accueil (widgets, tient sans défiler, bouton 2025, figurine dans l'affiche) et navigation mis à jour. Suite ordinateur verte en local.

**Fichiers** : voir `docs/taches/T-front-accueil-widgets.md`. `Rubriques.tsx` supprimé.

**Pour reprendre** : le widget Tierlist lit `listeTierlists()` ; en simulation (sans base) il montre sa version générique. Un nouveau widget s'ajoute dans `src/app/(site)/page.tsx`.
