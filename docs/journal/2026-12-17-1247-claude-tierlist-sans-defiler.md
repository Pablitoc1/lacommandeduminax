# Tierlist : sans défiler, plus large, sans « la bande »

Qui : Claude (dev-front, testeur). Suite de `docs/taches/T-tierlist.md`, décision `validees/2026-12-17-tierlist-validee.md`.

## Fait
- Textes : « Les membres » (source et rayon), « Comparer », « Tout le monde », « Tous ».
- Classer : `.tl-plein` (position fixe, plein écran, z-index 40, couvre le haut et le menu du bas) ; l'ardoise est en flex et ses lignes se partagent la hauteur. Ordinateur (60rem et plus) : grille carte / ardoise ; `Spectateurs` du questionnaire réutilisé (figurines dès 88rem).
- Autres écrans : classe `.tl-large` (64rem, sans `body:has`), `.tl-deux` (ardoise à gauche), `.tl-creer` (sélection collante à droite).
- Test navigateur `toutTientSansDefiler` dans `tests/navigateur/tierlist.spec.ts`.

## À savoir pour reprendre
- En local, les captures du serveur de dev doivent passer par `localhost` (pas `127.0.0.1`) : sinon Next bloque l'hydratation et les clics ne font rien.
- Captures avant/après : `/mnt/project-files/captures/tierlist/retours/`.
