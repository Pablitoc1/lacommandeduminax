---
responsable: claude (relais du front, Codex limité)
statut: fini
dépend de: T-front-habillage-comptoir (PR #20)
branche: claude/project-thread-kmpyct
pr: 24
---
# Nettoyer les écrans (retours du PO du 16/12, 15h40)

Retours : thèmes des questions pas repris simplement, polices, boutons qui dépassent ou pas fluides, surcharge de couches, informations pas claires. Consigne : reprendre la présentation de l'aperçu « The Jungles 2026 », habillée avec le comptoir.

Fichiers : src/styles/site.css, src/app/ (hors api/), src/components/.

Fini quand :
- /jungles s'ouvre sur la liste des thèmes (icône, avancement, une ligne chacun) et un bouton « Continuer » ;
- une question par écran : en haut les thèmes en icônes et un point par question du thème, en bas « retour » et l'action sur toute la largeur ;
- une seule surface par écran (plus de cartes), menu du téléphone en bas, un seul bouton rouge ;
- connexion et inscription sur l'écran du comptoir, profil et admin en lignes avec feuilles ;
- police préchargée ; aucun débordement à 390 px ni à 1280 px ; lint, types et tests navigateur passent.
