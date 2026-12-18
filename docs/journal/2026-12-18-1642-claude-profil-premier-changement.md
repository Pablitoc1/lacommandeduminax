# 18/12 16 h 42 · Claude (dev-front) · Profil : accroc au premier changement de figurine

Retour du PO : dans la vitrine du profil, chaque premier passage sur une figurine « buguait », plus ensuite.

**Cause** : l'animation d'arrivée partait au clic, alors que le modèle 3D de la nouvelle figurine (55 à 90 Ko) n'était pas encore téléchargé. L'ancienne figurine retombait sur le comptoir, puis la nouvelle la remplaçait d'un coup. Une fois en cache, plus rien.

**Fait** (`src/components/comptes/Vitrine.tsx`, `src/styles/profil.css`, `src/components/comptes/Profil.tsx`) :
- la nouvelle figurine n'arrive qu'une fois prête ; pendant le téléchargement, l'ancienne s'efface (classe `attend`) ;
- ouvrir « Changer de figurine » télécharge les autres une à une, les voisines d'abord (chaque modèle une seule fois) : les changements suivants sont immédiats ;
- « Prendre » : la figurine prise reste montrée pendant l'enregistrement (`useOptimistic`), elle ne revient plus un instant à l'ancienne ;
- après une perte du contexte WebGL, l'ancien modèle n'est plus réutilisé sur la nouvelle toile.

**Test** : nouveau test dans `tests/navigateur/profil.spec.ts` (modèles ralentis à 1,5 s, 10 demandes exactement).
