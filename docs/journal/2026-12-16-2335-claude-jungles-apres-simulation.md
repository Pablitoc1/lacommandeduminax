# 16/12 23h35 · Claude (designer, dev-front) · /jungles après la simulation complète

Points du rapport `docs/qualite/2026-12-16-simulation-complete.md` (PR 52) qui touchent /jungles. Le rapport a été fait sur `main` avant les PR 49 et 51.

## Fait
- B1, F18 : assiette plus compacte et moins d'espace entre les blocs ; à 390 × 844, la première rangée d'idées (affiche et titre) est entière au-dessus de la barre « Suivant ».
- G1 : chaque question a sa place dans l'historique du navigateur ; le bouton retour du téléphone revient à la question d'avant (et l'avance à la suivante).
- G5 : « Terminer » mène à un écran de fin : « Merci <pseudo>. », le nombre de questions sans réponse avec un bouton pour y aller, retour à l'accueil, puis le récap.
- F6 : le récap montre les petites affiches choisies.
- B2 (sur nos écrans) : une œuvre sans affiche a une couverture en couleur (teinte tirée du titre) avec son titre, au lieu d'une initiale ; aussi dans les nommés, le vote, le palmarès et l'admin (`LigneCandidat`, `Pochette`). La cérémonie n'est pas touchée (autre fil).
- G6 : « Enregistré » s'affiche en haut de l'écran, il ne cache plus « Suivant ».
- F1 : la cloche se ferme en 0,48 s au lieu de 0,6 s.
- F3 : « L'an dernier » écrit en toutes lettres. F5 : l'aide des propositions n'est plus affichée au vote.

## Pas fait ici
G7 (titre libre accepté partout) : choix produit. F2 (icônes sans nom) : le nom du thème en cours est sous la piste. Dates, connexion, cérémonie : autres fils.

## Fichiers
`src/components/jungles/Questionnaire.tsx`, `Recap.tsx`, `Candidat.tsx`, `couverture.ts`, `champs/ChoixCandidats.tsx`, `src/styles/jungles.css`, `src/styles/site.css`.
