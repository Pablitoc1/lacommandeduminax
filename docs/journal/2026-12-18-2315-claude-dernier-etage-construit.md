# 18/12, 23 h 15 · Claude · Dernier étage construit sur le site

Feu vert du PO à 21 h 50 (« go le jeu à l'air top ») : construit sur les salons de La balance, comme le veut sa règle pour tout jeu en direct.

Fait :
- moteur en mémoire (`src/server/salons/etage/`), règles dans `src/lib/etage.ts` : vote caché jusqu'au verrou, majorité, Confiance qui double un vote, capitaine tournant qui tranche et joue les jokers, Palier, Service, Descendre, chute à l'étage de sécurité, sommet ; historique des parties (« etage ») ;
- 120 questions en trois niveaux (`questions.ts`), sans redite dans un même salon tant qu'il en reste ;
- écrans au look de la maquette (`src/components/etage/`, `src/styles/etage.css`) : accueil, rejoindre sans compte, salon (temps et jokers réglables), partie, fin ; vérifiés sans défilement à 390 x 664, 360 x 600 et 1280 x 720 ;
- carte « Dernier étage » dans Jeux ; `useAmbiance(null)` pour imposer le silence ;
- tests : `tests/unitaires/back/etage.test.ts`, `tests/navigateur/etage.spec.ts` ;
- musique proposée sur la planche d'écoute (artifact 6c9e6f81) : partition « etage », thé dansant d'hôtel des années 30, PAS dans le code du site.

À savoir pour reprendre :
- quand le PO valide la musique : ajouter la partition « etage » à `src/components/son/musique.ts` (prête dans `docs/design/quiz-paliers/musique/partition-etage.ts.txt`), remplacer `useAmbiance(null)` par `useAmbiance("etage")` dans `SalonEtage.tsx` et `EntreeEtage.tsx`, et la règle de `ambiances.ts` ;
- choix pris par Claude listés dans `docs/design/quiz-paliers/README.md`.
