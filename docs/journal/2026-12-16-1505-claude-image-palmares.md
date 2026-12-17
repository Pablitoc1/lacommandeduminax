# Image du palmarès (B8) · claude (dev-back)

Fait : `GET /api/editions/<id>/palmares/image`, une image PNG 1080 × 1920 du palmarès (gagnants de chaque catégorie, points, ex æquo réunis), générée par notre serveur avec `next/og` et la police Geist embarquée dans Next.js. Mêmes droits que `palmares` ; marche aussi pour l'archive 2025 et en simulation.

À savoir : `next/og` télécharge un emoji (jsDelivr) ou une police (Google Fonts) dès qu'un caractère manque à la police. Le texte passe donc par `texteSur`, qui ne garde que le latin accentué et la ponctuation courante ; un test vérifie qu'aucune requête ne sort, et qu'elle sortirait sans ce filtre.

Fichiers : src/server/palmares/image.tsx, src/server/palmares/texte.ts, src/app/api/editions/[id]/palmares/image/route.ts, tests/unitaires/back/image-palmares.test.ts, docs/architecture/contrat-et-simulation.md, docs/taches/T-back-image-palmares.md, docs/etat.md.

Pour reprendre : style neutre regroupé en haut de `image.tsx` (couleurs, tailles), à reprendre avec la DA. Aperçu : /mnt/project-files/apercus/palmares-2026-neutre.png (données simulées).
