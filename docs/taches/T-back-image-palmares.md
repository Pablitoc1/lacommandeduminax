---
responsable: claude (dev-back)
statut: fini
dépend de: T-back-reponses, T-da-iteration-piste-4
branche: claude/project-thread-a3jjch
pr: 18
---
# Image du palmarès téléchargeable (B8)

Fichiers : src/server/palmares/, src/app/api/editions/[id]/palmares/image/

Fini quand : image 1080 × 1920 au style de la DA validée.

En attendant la DA : version neutre (comme les écrans de la PR 17), couleurs et tailles regroupées dans un seul fichier pour être reprises.

Fait (16/12) : image PNG 1080 × 1920 générée par `next/og` (inclus dans Next.js) avec la police embarquée Geist, version neutre ; texte filtré pour qu'aucun emoji ni caractère rare ne déclenche de téléchargement externe (testé : aucune requête sortante). Route protégée comme le palmarès. Tests : `tests/unitaires/back/image-palmares.test.ts`.

Reste : reprendre le style quand la DA sera validée (Codex, ou Claude sur demande).
