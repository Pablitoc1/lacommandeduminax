---
responsable: claude (dev-back)
statut: fini
dépend de: T-back-base-acces
branche: claude/project-thread-a3jjch
pr: 15
---
# Photos, puis vidéos (B7)

Fichiers : src/server/fichiers/, src/app/api/fichiers/, db/schema/commun.ts (migration 0004)

Fini quand : une photo trop lourde est réduite, jamais refusée.

Vidéos : recommandation de a-trancher/2026-12-16-videos-dans-moment.md appliquée par défaut (consigne du chef, 16/12) : réduites par ffmpeg, 720p, 60 s, 100 Mo à l'envoi.

Fait (16/12) : envoi en flux (100 Mo au plus), format reconnu aux premiers octets, photos réduites par sharp (rotation, WebP 1600 px et vignette 480 px, sans métadonnées), vidéos réduites par ffmpeg une à la fois (720p, H.264, 60 s, sans métadonnées), lecture réservée aux membres avec morceaux (Range), moments avec photo ou vidéo, photo de profil. Simulation comprise (fiches en mémoire, fichiers dans `donnees/fichiers`). Tests : `tests/unitaires/back/fichiers.test.ts`.

Plus tard : effacer les fichiers jamais utilisés (envoyés puis abandonnés) et ceux d'un compte désactivé ; affiches du catalogue (avec les sources du catalogue).
