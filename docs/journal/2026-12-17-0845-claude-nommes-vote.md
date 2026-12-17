# 17/12 8h45 · Claude (designer, dev front) · Nommés par thème, vote sur l'assiette

Tâche : `docs/taches/T-front-interface-usage.md` (lots 4 et 5).

## Fait
- Nommés : un thème par écran avec la même piste qu'aux propositions (au lieu d'une page de 7 000 px), affiches en mur 3 par ligne, bas « thème suivant », glisser le doigt.
- Vote : les nommés en mur d'affiches (extraits musicaux compris) ; on touche dans l'ordre, ils se posent sur l'assiette avec leur rang (1, 2, 3) ; la cloche tombe sur le podium en passant à la suite. Soi-même : grisé, « C'est toi ».
- La piste est sortie dans `src/components/jungles/Piste.tsx` (servie aux propositions, au vote et aux nommés).

## Fichiers
`src/components/jungles/Nommes.tsx`, `Piste.tsx`, `Questionnaire.tsx`, `champs/Podium.tsx`, `champs/ChoixCandidats.tsx` (`Assiette` et `Visuel` exportés, rang sur les places), `src/styles/jungles.css`.

## À savoir
Captures avant/après : `/mnt/project-files/captures/interface/vote-avant-apres.png`, `nommes-avant-apres.png`.
