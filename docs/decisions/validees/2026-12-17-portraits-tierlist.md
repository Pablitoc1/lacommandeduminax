# 17/12/2026 · Portraits des membres dans la Tierlist

**Demande du PO** (17/12, 16h12, heure de Paris) : « Les images sont flou et mal crop c'est pas grave si la têt ou des éléments sortent un peu du cercle ça rend le modèle 3D encore plus réaliste ».

**Décision (remplacée plus bas)** : dans toute la Tierlist (création, jeu, ardoise, liste, image à partager), chaque membre est un portrait rond, net sur écran Retina. Le rond touche le bas du portrait ; la tête, la couronne, le chat ou les oreilles dépassent par le haut. Le corps reste coupé par le rond. Sur l'ardoise, le rond est d'ardoise plus claire ; ailleurs, de la couleur des surfaces. Un membre choisi a un anneau autour de son rond, derrière la tête.

Portraits fabriqués par `docs/design/comptoir/figurines/portraits.mjs`. L'accueil, le profil et le récap gardent leurs images (`public/bande/tetes/`, `public/bande/figurines/`), inchangées.

## Mise à jour, 17/12 18h14
**Retour du PO** : « je veux vraiment la tête et uniquement la tête des figurines avec leurs accessoires mais entièrement comme si tu enlevais la tête de ta petite figurine [...] il faut surtout faire un truc bien standardisé qui pourra s'appliquer aux futures figurines ».

**Décision** : le portrait n'est plus une découpe d'image. C'est la tête seule du modèle 3D (la même que le logo), entière, accessoires compris, dessinée de trois quarts sans corps ni ombre, à l'échelle du logo, par une seule commande sans réglage à la main (`node portraits.mjs`). Elle est posée sur un rond centré dont elle peut dépasser.
