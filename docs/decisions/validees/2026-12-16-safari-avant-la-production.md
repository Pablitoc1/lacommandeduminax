---
statut: validée
date: 2026-12-16
obtenue par: claude
validée par le PO: oui (carte de décision du 16/12, 20 h 09, heure de Paris)
---
# Les tests Safari (iPhone) signalent sans bloquer la préproduction

Décision : les tests navigateur iPhone (Safari/WebKit) tournent sur chaque pull request et sur `main`, et leurs échecs restent visibles, mais ils ne bloquent plus la fusion ni la mise en préproduction. Ils doivent être verts sur le commit livré avant toute mise en production (point 1 du dossier de livraison). Lint, types, tests unitaires, tests navigateur sur ordinateur (Chromium) et image Docker restent bloquants.

Mots du PO : « c'est quoi ces test qui prennent autant de temps c'est pas normal d'avancer à 2 à l'heure comme ça », puis, à la question « Les tests Safari (iPhone) doivent-ils bloquer la mise en préproduction ? », le choix « Safari signale sans bloquer ».

Pourquoi : un bug propre à Safari (le logo animé, le 16/12) a bloqué toute la préproduction pendant des heures. La préproduction ne touche pas les amis ; la production, si.

Où : `.github/workflows/verifier.yml` (job « Tests navigateur (iPhone, Safari, non bloquant) »), `docs/livraison/`.
