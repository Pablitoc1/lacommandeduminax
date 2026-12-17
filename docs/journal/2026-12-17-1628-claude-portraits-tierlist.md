# 17/12 16h28 · Claude (dev-front) · Portraits nets dans la Tierlist

**Fait**
- Nouveaux portraits `public/bande/portraits/<id>-128|256|512.webp`, tirés des images 720 × 960 de la bande par `docs/design/comptoir/figurines/portraits.mjs` (cadrage de chaque tête en haut du script). Le rond touche le bas ; couronne, chat, oreilles dépassent par le haut ; sceptre du gobelin et compagnon du randonneur coupés pour ne pas laisser de morceaux sur le côté.
- Tierlist : `Visuel` sert les portraits avec `srcset` et `sizes` (prop `affiche`), `tot` pour ceux visibles à l'arrivée. Le rond est un fond CSS de `img.tl-tete` (centre 57 %, rayon 43 %), ardoise claire sur l'ardoise. Membre choisi : anneau en `::before`, derrière la tête (unités `cqw`). Même portrait sur le rond dans l'image à partager.
- Mesures (tests de vitesse, téléphone moyen en 4G lente) : `/tierlist/creer` passe de 0,69 s à 1,46 s pour le plus grand élément (les portraits, qui sont maintenant le plus grand élément), sous le seuil de 2,5 s. Images : 21 Ko avant, 143 Ko après au téléphone.

**Fichiers** : voir `docs/taches/T-front-tierlist-portraits.md`.

**Pour reprendre** : un nouveau membre a besoin d'une ligne dans `CADRES` de `portraits.mjs`, puis `node portraits.mjs`. Les anciennes têtes (`public/bande/tetes/`, `figurines/`) servent encore à l'accueil, au profil, au récap et au bouton de chargement : non touchées.
