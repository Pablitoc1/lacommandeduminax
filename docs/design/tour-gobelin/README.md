# La tour du Roi gobelin

Jeu de gestion solo. « Est-ce que tu as une tour ? » : on fait monter la tour du Roi gobelin étage par étage, ses gobelins produisent de l'or même quand on n'est pas là, et la tour penche si les salles lourdes sont mal placées. Idée n° 4 du lot `docs/idees/2026-12-18-jeux-solo-et-gestion.md`.

Maquette jouable : `maquette/index.html` (servir le dossier, par exemple `python3 -m http.server`), artifact `0e9f1617-48e1-4f5f-8087-1dd276057c1f`. Tout y va beaucoup plus vite que dans le vrai jeu. Avec `?test` dans l'adresse, `window.__tour` sert aux tests.

## Les règles de la maquette
- **Départ** : la salle du trône (rez-de-chaussée, 3 lits, l'impôt du roi : 0,5 or par seconde), 2 gobelins, 50 or.
- **Monter d'un étage** : 20 or, puis 30 % de plus à chaque étage. Chaque étage a deux cases, à gauche et à droite de l'escalier.
- **Les salles** (prix de base, +18 % pour chaque salle du même type ; poids en carrés)
  | Salle | Poids | Effet | Dès |
  |---|---|---|---|
  | Dortoir | 1 | +3 lits | 0 |
  | Cuisine | 1 | attire un gobelin toutes les 7 s, s'il y a un lit | 0 |
  | Forge | 3 | 1 or par seconde, avec 2 gobelins | 0 |
  | Trésor | 2 | +150 or de réserve (au-delà, l'or n'entre plus) | 0 |
  | Catapulte | 3 | la toucher : un gobelin s'envole et revient avec de l'or (recharge 15 s) | 6 étages |
  | Cage à dragon | 5 | toutes les forges +50 % | 12 étages |
  | Balcon royal | 2 | +1 couronne quand on rase | 20 étages |
- **Niveaux** : toucher une salle construite pour l'améliorer (jusqu'au niveau 5 : effet multiplié, un peu plus lourde) ou la démolir.
- **L'équilibre** : la tour penche du côté le plus lourd, et un poids compte plus haut dans la tour. Au-delà de 4°, elle se fissure et le roi prévient ; au-delà de 8°, le haut s'écroule (on perd des étages jusqu'à ce qu'elle tienne). Le choix d'une salle prévient avant : « La tour va pencher », « Fera tomber le haut ».
- **Absence** : en revenant, les gobelins ont produit pendant ce temps (dans la limite de la réserve). Bouton de maquette : « revenir dans 8 h ».
- **Raser** (dès 15 étages) : une couronne par tranche de 5 étages, plus les balcons. Chaque couronne : +25 % d'or pour toujours. Le record reste.
- **Classement** : la plus haute tour jamais atteinte (raser ne fait pas descendre) et les étages construits depuis lundi. À l'écran, un horizon de tours côte à côte ; sur ordinateur, la liste à gauche. Exemple seulement.
- **Musique** : fanfare de gobelins en ré mineur (kazoo, tuba, oum-pa), faite par le navigateur, sans fichier.

Réglages en tête du script (`const R`, `SALLES`).
