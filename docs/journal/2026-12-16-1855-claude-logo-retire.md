# Le logo animé est retiré de main, le temps de le réparer

Qui : Claude (DA). Tâche : T-da-logo-bande.

Pourquoi : depuis la PR 30, les tests iPhone bloquent la mise à jour de la préproduction. Le 4e chargement de page rapide ne se termine jamais, dans WebKit sous Linux.

Fait : le site reprend la sonnette. Le calcul des têtes reste dans `docs/design/comptoir/figurines/logo.mjs`.

À savoir (25 essais par variante sur GitHub) : avant le logo, 0 blocage ; avec, 17 à 21. Les images qui tournent ne sont pas en cause : sans elles, il reste 18 blocages. Le cache, l'icône d'onglet et la consigne `no-referrer` non plus. Diagnostic sur la branche `claude/diag-logo`.
