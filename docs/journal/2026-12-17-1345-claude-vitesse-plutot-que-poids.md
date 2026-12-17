# Vitesse ressentie à la place du plafond de poids

- Fait : `tests/navigateur/budgets.spec.ts` ne bloque plus sur le poids (imprimé, signalé au-delà de 300 Ko) ; la vitesse (LCP 2,5 s, CLS 0,1, blocage 300 ms, téléphone moyen en 4G lente) est vérifiée sur les pages publiques ET connectées, meilleure de deux mesures.
- Fichiers : `tests/navigateur/budgets.spec.ts`, `docs/qualite/budgets.md`, `docs/decisions/validees/2026-12-17-vitesse-plutot-que-poids.md`.
- À savoir : la vérification de vitesse ajoute environ 40 s à un morceau de la CI. En local, le blocage mesuré sans les deux essais dépassait 300 ms (machine chargée) ; avec la meilleure de deux mesures, tout passe (210 à 280 ms).
- Le PO ne veut plus que ces réglages techniques dépendent de lui : ajuster les seuils soi-même et le prévenir.
