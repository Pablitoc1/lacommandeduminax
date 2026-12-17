---
responsable: claude (chef de projet, test de bout en bout)
statut: fini
dépend de: T-back-reponses, T-front-nettoyage-ecrans
branche: claude/project-thread-284plw
pr: 27, 28, 29
---
# Édition de test complète et règles des phases

Fichiers : src/server/regles/nommes.ts, src/server/reponses/service.ts, src/server/simulation/moteur.ts, src/server/actions/edition.ts, src/server/lecture/organisation.ts, src/lib/types.ts, src/components/admin/Moderation.tsx, src/app/(site)/admin/page.tsx, src/components/ceremonie/Diaporama.tsx, tests/unitaires/back/

Fini quand : une édition complète a été jouée (comptes, propositions, nominations, vote, cérémonie, palmarès) sur mobile 390 px et ordinateur, les bugs clairs sont corrigés, le reste est listé pour le PO.

Fait (16/12) :
- 8 nommés par catégorie (décision du PO), `NB_NOMMES` dans `src/server/regles/nommes.ts`, diaporama des nommés sur deux lignes au-delà de 5.
- Règles des phases validées : `docs/decisions/validees/2026-12-16-details-des-phases.md`.
- L'administrateur retire une proposition hors sujet (propositions et nominations), nommés recalculés : section « Propositions » de l'admin.
- Édition jouée en local sur une vraie base (version construite comme la préproduction) : 8 comptes, 37 questions chacun (dont photos), retrait d'un hors-sujet, nominations, vote (15 catégories), cérémonie (diaporama), palmarès publié, image téléchargée. Mobile 390 px et ordinateur.
- Corrigé : propositions d'une catégorie marquées « Anonyme » (et non « Secret », les autres voient ce qui est proposé) ; un titre tapé identique à une suggestion reprend la suggestion (les voix ne se partagent plus) ; nommés et vote en grille serrée (3 par ligne au téléphone) ; mots anonymes identiques regroupés (« 2 fois ») ; réponses personnelles sans barres inutiles, 9 par diapo ; plus de « · Photo » sous une photo ; initiale à la place d'une image absente ; « 1re édition » ; bouton « Ouvrir le diaporama » sur l'accueil de l'admin pendant la cérémonie ; 15 inscriptions par heure et par connexion au lieu de 5.

Le PO (18 h 04) : « go pour tout » → palmarès replié (podium visible, suivants et réponses de chacun repliés), infobulle sur les égalités de points, ex æquo gardés (`validees/2026-12-16-suites-du-test-d-edition.md`), PR 29.
