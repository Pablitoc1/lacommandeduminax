# T-mode-sombre · Clair, Sombre ou Automatique

- Responsable : Claude (designer, dev-front, testeur)
- Statut : fait, en attente du regard du PO sur les captures
- Demande : `docs/decisions/validees/2026-12-17-mode-sombre.md`

## Fait
1. Palette de nuit du comptoir et du jaune des awards dans `src/styles/tokens.css` (copie dans `docs/design/comptoir/tokens.css`), contrastes vérifiés (textes 4,5 au moins, traits et bouton rouge 3 au moins).
2. Script du `<head>` (`src/components/site/apparence.ts`) : pose `data-theme` avant le premier affichage, suit l'appareil en direct en Automatique, colore la barre du navigateur.
3. Choix dans le profil (`ChoixApparence`), et sans compte par la lune du haut du site (`BoutonApparence`).
4. Couleurs écrites en dur ajustées dans `src/styles/sombre.css` (bulles, rebord de « ta commande », widget du contrat, ombres). Cérémonie forcée en clair.
5. Tests : `tests/unitaires/apparence.test.ts`, `tests/navigateur/apparence.spec.ts`.
