# Safari ne bloque plus la préproduction

Qui : Claude (mise en ligne). Choix du PO sur carte de décision, 16/12, 20 h 09.

Fait : `.github/workflows/verifier.yml`, le job Safari passe en `continue-on-error` (il tourne et signale, la vérification reste verte). Décision : `validees/2026-12-16-safari-avant-la-production.md`. Dossier de livraison : point 1 exige Safari vert sur le commit livré.

À savoir : une PR peut être fusionnée avec Safari rouge ; le chef note alors le problème et le fait corriger avant la production.
