# 17/12 8h35 · Récap perso « Mon année »

Fait : maquette validée par le PO, puis le récap complet (données, copie privée des réponses secrètes à la fin du vote, story plein écran, image téléchargeable, entrée sur l'écran « Merci » et dans le profil), tests.

Fichiers : voir `docs/taches/T-recap-mon-annee.md`. Retouches minimes dans des fichiers du fil interface, annoncées au chef : `src/components/jungles/Recap.tsx` (bouton « Voir mon année ») et `src/app/(site)/profil/page.tsx` (`<MesRecaps />`).

À savoir :
- Calcul pur partagé serveur et simulation : `src/server/regles/recap.ts`. Les codes de question (m-artiste, s-top…) sont lus dans `src/components/recap/contenu.ts`.
- `recap_prive` est écrit dans `cloturer()` juste avant l'effacement des réponses secrètes ; contenu chiffré avec la clé de l'édition, lié au compte (AAD `recap:<compte>`). Les votes ne sont jamais copiés.
- `recap.css` et `recap-profil.css` sont importés par leurs composants (pas dans globals.css) : les autres pages restent sous le budget de 300 Ko.
- La tête de la bande vient du nom affiché (`teteDe`), sinon la photo ou l'initiale.
- La musique ne démarre que si l'on arrive sur l'écran en touchant (règle des navigateurs) ; sinon le bouton lecture.
- Voir en simulation : `SIMULATION_COMPTE=gorille npx next dev`, puis `/recap/e-2026`.
