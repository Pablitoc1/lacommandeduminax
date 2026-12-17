# 16/12 23h50 · Extraits musicaux dans les propositions

Fait : écoute des extraits Deezer (30 s) sur les questions musique, titre le plus connu quand on choisit un artiste, lecteur unique réutilisable.

Fichiers : `src/server/catalogue/extraits.ts`, `src/app/api/catalogue/extrait/route.ts`, `src/server/simulation/extrait.ts` (mélodie générée en simulation), `src/components/ui/lecteur.ts`, `src/components/ui/Extrait.tsx`, `src/components/jungles/champs/ChoixCandidats.tsx`, `src/components/jungles/Questionnaire.tsx`, `src/styles/jungles.css`, `src/components/ui/Icone.tsx` (lecture, pause), `aUnExtrait` pour les artistes et albums Deezer (`sources/deezer.ts`, `awards/editions.ts`, `simulation/moteur.ts`), tests `tests/unitaires/back/extraits.test.ts`.

À savoir :
- Le relais n'accepte que les hôtes `cdn*-preview*.dzcdn.net` en https, du son seulement, 3 Mo max, et transmet `Range` (lecture sur iPhone).
- Deezer n'est pas joignable depuis la session cloud : le vrai catalogue est à vérifier sur la préprod.
- La cérémonie peut reprendre `BoutonExtrait` / `ecouter()` ; la barre s'affiche avec `<BarreLecture />`.
- Vidéo (sans le son) : /mnt/project-files/captures/extraits/.
