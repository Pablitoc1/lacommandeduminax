# L'atelier de la figurine · proposition du 18/12/2026

Demande du PO (18/12, étape 2 de la roadmap) : pouvoir créer sa figurine et la modifier (accessoires, barbe, lunettes, couleur de peau). Maquette seulement, en attente de son feu vert.

Ouvrir `maquette.html` (avec le dossier `polices/` à côté). Copie en ligne : https://claude.ai/artifact/76Xy6xgNzoBfjkWvCz4RMn

## L'idée
- **La figurine change à l'instant** : elle est dessinée en direct par la carte graphique du téléphone, avec le même modèle que les figurines de la bande (`docs/design/comptoir/figurines/modele.glsl`). Plus d'attente de plusieurs minutes.
- On part de la **figurine neutre, encore à peindre** (la base grise) : on la peint et on l'habille.
- Elle reste dans la **vitrine** du profil (mur clair, comptoir, plaque avec le pseudo). Elle tourne au doigt et fait un petit saut quand on change une forme.
- **Six onglets** : Peau, Cheveux, Visage, Accessoires, Tenue, Silhouette. Chaque choix de forme est une tuile qui montre **sa propre tête avec cette option**, dans ses couleurs du moment. Chaque couleur est un pot de peinture.
- Deux outils dans la vitrine : **Au hasard** (dé) et **Défaire**. Une seule action rouge : **Enregistrer**. Après l'enregistrement, la tête de l'en-tête change tout de suite.

## Ce qu'on peut changer (v1, listes fermées)
| Onglet | Choix |
|---|---|
| Peau | 8 teintes |
| Cheveux | Aucun, Ras, Courts, Bouclés, Longs, Chignon ; 9 couleurs (aussi pour la barbe) |
| Visage | Barbe : Aucune, Moustache, Courte, Longue · Lunettes : Aucune, Rondes, Carrées, Soleil |
| Accessoires | Sur la tête : Rien, Casquette, Bonnet, Bandeau (14 couleurs) · Au cou : Rien, Chaîne, Écharpe |
| Tenue | T-shirt ou Sweat à capuche ; couleur du haut, du pantalon, des baskets (14 couleurs) |
| Silhouette | Taille : Petit, Moyen, Grand · Carrure : Mince, Normale, Costaud |

## Construction prévue (après le feu vert)
- `compte.apparence` (JSON validé par une liste fermée côté serveur), comme prévu dans `docs/architecture/avatar-figurine.md`.
- L'éditeur dessine en direct (ce moteur, mis au propre en TypeScript). À l'enregistrement, le téléphone dessine aussi le portrait standard (128/256/512) ; le serveur le vérifie, le réduit et le range comme un fichier, avec une version dans l'adresse.
- `portraitFigurine` / `imageFigurine` prennent la version d'apparence : les écrans ne changent pas. La vitrine du profil dessine la figurine personnalisée en direct.
- Les figurines de la bande restent telles quelles. Sans 3D sur l'appareil : le portrait.
- Rien ne touche au vote des Jungles.
