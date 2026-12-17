# Photos et vidéos des moments (B7) · claude (dev-back)

Fait : envoi et lecture des photos et vidéos, sans aucun service externe (sharp et ffmpeg sur notre serveur).
- `POST /api/fichiers` : le fichier brut en corps, 100 Mo au plus, format reconnu aux premiers octets, Origin vérifié, 60 envois par heure et par compte.
- Photos : rotation, WebP 1600 px et vignette 480 px, sans position GPS ni appareil. Jamais refusées pour leur taille.
- Vidéos : file d'attente, une à la fois, 720p H.264, coupées à 60 s, sans métadonnées. Échec : le fichier disparaît du moment.
- `GET /api/fichiers/<id>` : membres connectés seulement, lecture par morceaux pour les vidéos, cache privé.
- Moments avec photo ou vidéo (base et simulation), photo de profil (`changerPhoto`).
- Vidéos acceptées par défaut (recommandation de `a-trancher/2026-12-16-videos-dans-moment.md`, consigne du chef).
- La vérification automatique installe ffmpeg pour les tests de vidéos.

Fichiers : db/schema/commun.ts, db/migrations/0004_fichiers.sql, src/server/fichiers/, src/app/api/fichiers/, src/server/reponses/, src/server/simulation/moteur.ts, src/server/auth/comptes.ts, src/server/actions/comptes.ts, src/server/awards/editions.ts, .github/workflows/verifier.yml, tests/unitaires/back/fichiers.test.ts, docs/architecture/contrat-et-simulation.md.

Pour reprendre :
- La file des vidéos tourne dans le serveur de l'application ; après un redémarrage, elle repart au premier envoi ou à la première lecture d'une vidéo en attente.
- Pas encore de ménage des fichiers abandonnés ni de ceux d'un compte désactivé.
- Mémoire : `mem_limit: 900m` pour l'application ; une vidéo 720p sur un fil reste bien en dessous.
