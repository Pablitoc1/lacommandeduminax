# 18/12, 15 h 45 · Claude (dev-front, testeur) · bouton Réglages construit

- Fait : un seul bouton Réglages (son + apparence) partout, vignettes d'apparence, pause de la course à l'ouverture. Détail : `docs/taches/T-reglages.md`.
- Fichiers : `src/components/site/Reglages.tsx`, `ChoixApparence.tsx`, `EnTete.tsx`, les 4 jeux, `course-du-rat/moteur.ts` (Échap ignoré quand une feuille est ouverte), `src/styles/son.css`, `site.css`, `course-du-rat.css`, tests `son.spec.ts` et `apparence.spec.ts`.
- À savoir : le fil « Aperçu et partage » ajoutera un bouton Inviter juste avant Réglages dans `EnTete.tsx` après cette fusion. Le fil du profil peut ouvrir `FeuilleReglages` depuis une ligne du profil.
