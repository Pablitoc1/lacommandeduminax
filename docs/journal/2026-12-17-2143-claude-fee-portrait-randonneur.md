# 17/12, 21 h 43 · Claude (designer) · L'IA vole à côté du portrait du randonneur

## Fait
- Le PO voulait voir le compagnon du randonneur (l'IA) sur ses portraits de tête, pas seulement sur la figurine entière : « comme une petite fée à côté qui le menace avec son marteau », en reprenant le modèle existant.
- `randonneur.glsl` : le compagnon est repris tel quel, dans un bloc `#ifdef PORTRAIT` après `//@tete`, avec sa propre place (`versFee` : FP, FE, FI). Ni la figurine entière ni le logo (tête qui tourne) ne le voient.
- `portraits.mjs` : si la tête a un bloc `#ifdef PORTRAIT`, une première passe rapide trouve la tête seule, puis le portrait est dessiné avec le compagnon, centré sur la tête ; le carré grandit juste assez (599 → 697 px de rendu). Les autres figurines sortent exactement comme avant (aucune n'a été recalculée).
- Choix du PO sur la carte (17/12, 21 h 38) : « Sans ailes ». La variante avec ailes de fée a été essayée puis retirée.
- `public/bande/portraits/randonneur-128|256|512.webp` recalculés (9 min en cloud). L'empreinte `?v=` change toute seule.
- `LISEZMOI.md` : la règle pour un compagnon de portrait.

## Pour reprendre
- Aperçus : `captures/fee-randonneur/` dans les fichiers du projet.
- Le logo n'a pas été touché : si le PO veut aussi la fée sur la tête qui tourne, il faudra un réglage à part dans `cuire.mjs` (et surveiller le poids).
