# Tests Safari iPhone remis au vert après le contrat

Qui : Claude (dev-front, testeur). Branche `claude/project-thread-7kxj69`.

## Fait
- Accueil au téléphone avec le contrat (iPhone 14, 390 x 664) : « Demander un contrat » et « Toutes les tierlists » deviennent des boutons ronds de 44 px avec une icône (enveloppe, liste) ; le libellé reste pour les lecteurs d'écran. La tuile Tierlist montre son nom, les têtes et les boutons ; son titre reste lu par les lecteurs d'écran.
- La consigne datée de l'affiche des Jungles reste visible (décision du PO : dates affichées à tous), en plus petit.
- La marge du bas des pages n'est plus touchée (l'accueil caché après une navigation la changeait sur la Tierlist).
- Test du contrat : la saisie de la mission se refait tant que la page n'a pas fini de se charger (Safari lent).
- Vérifié en local : accueil, contrat, admin, iphone, navigation, tierlist au format iPhone 14 (Chromium) : 28/28 ; ordinateur 64/64 ; lint et types.

## Fichiers
`src/styles/accueil.css`, `src/components/accueil/WidgetContrat.tsx`, `src/components/accueil/WidgetTierlist.tsx`, `src/components/ui/Icone.tsx` (icône enveloppe), `tests/navigateur/contrat.spec.ts`.
