---
responsable: claude (dev-back)
statut: fini
dépend de: T-back-editions
branche: claude/project-thread-a3jjch
pr: 13
---
# Réponses secrètes, clôture, résultats (B4)

Fichiers : src/server/reponses/, src/server/chiffrement.ts, db/schema/awards.ts (migration 0003), src/server/lecture/, src/server/actions/edition.ts

Fini quand : réponses modifiables jusqu'à la clôture, résultats calculés à la clôture.

Règles : recommandations par défaut des détails des phases (consigne du chef, 16/12) ; réponses secrètes effacées à la clôture (architecture), en attendant « revoir ses réponses ».

Fait (16/12) : propositions, nommés figés (ex æquo gardés), vote secret chiffré parmi les nommés, réponses signées ou secrètes, changement d'étape par l'administrateur, fin du vote (totaux puis effacement des réponses secrètes), palmarès, participation, effacement des réponses d'un compte désactivé. Tests : `tests/unitaires/back/reponses.test.ts`.

Reste ailleurs : photos et vidéos des moments (B7), image partageable et mode présentation (écrans, Codex).
