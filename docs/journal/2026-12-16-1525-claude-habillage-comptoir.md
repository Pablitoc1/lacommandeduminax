# Écrans habillés avec « Le comptoir » · claude (relais du front)

Fait : le design system « Le comptoir » (PR #19, `docs/design/comptoir/`) appliqué à tous les écrans de la PR #17.
- `src/styles/tokens.css`, `tailwind.css`, `composants.css` : copies telles quelles du comptoir (seul changement : les polices pointent vers `/polices/`). `composants.css` est importé en `layer(components)`.
- `src/styles/site.css` : les compléments des écrans, sur les mêmes réglages (page, plaque, titre de question, pochette sans image, infobulle, barres par thème, jauge, barre du bas des questions, navigation, étapes de l'admin, rangs).
- `src/styles/ceremonie.css` : le diaporama en comptoir sombre (couleurs inversées, Geologica). Pas de rouge : il sert à agir.
- `public/polices/` : Geologica 400 et 600 (OFL), servies par notre serveur.
- Composants : `ui/Icone.tsx` (icônes et sonnette du comptoir), `ui/Champ.tsx` (champ, saisie, aide, erreur), `MessageErreur` (couleur `--alerte`, icône, phrase), `Avatar` (photo ou initiale, classe `tete`), `Progression` (`.avance`).
- Écrans : bouton rouge unique par écran (Entrer avec une passkey, Créer mon compte, Commencer ou Reprendre, Suivant, l'étape suivante de l'admin), les autres en `second` ou `texte`. Œuvres en `.grille` de `button.oeuvre` avec `.coche` (propositions et podium : rang dans la coche), notes et choix en `.pastille`, listes en `.lignes`, dépôt de photo en `.depot`, confirmation des étapes dans une `dialog.feuille`.
- Pas de figurines : l'initiale à la place de la tête.
- Tests navigateur : nouveaux libellés, et un test qui vérifie le fond du comptoir, la police Geologica et l'absence de ressource chargée chez un tiers.

Vérifié : lint, types, 6 tests navigateur (Chromium, PostgreSQL local), aucun défilement horizontal à 390 px sur chaque écran (propositions, vote, nominations, récap, palmarès, admin, profil, connexion, inscription), diaporama à 1280 px.

Pour reprendre :
- Les écarts assumés : l'enregistrement automatique s'affiche en petit texte sous la question (pas la pastille `.message`, qui faisait sauter la mise en page) ; la barre du bas du téléphone (`.barre` avec la sonnette « Partager ») n'est pas utilisée tant que le partage n'existe pas : la navigation reste sous le logo.
- Les awards peuvent recevoir leur propre direction artistique en redéfinissant les couleurs sur leur conteneur (règle « Les sections » du README).
