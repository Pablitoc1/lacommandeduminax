# 17/12, 23 h 30 · Mode sombre : Clair, Sombre ou Automatique

**Qui** : Claude (designer, dev-front, testeur).

**Fait** : demande du PO, `docs/decisions/validees/2026-12-17-mode-sombre.md`. Palette de nuit du comptoir et du jaune des awards dans les réglages (`tokens.css`), script du `<head>` qui pose le thème avant le premier affichage et suit l'appareil en Automatique, choix dans le profil et, sans compte, par la lune du haut du site. Cérémonie toujours en jaune de plein jour. Tâche : `docs/taches/T-mode-sombre.md`.

**Fichiers** : `src/styles/tokens.css` (et sa copie `docs/design/comptoir/tokens.css`), `src/styles/sombre.css` (nouveau), `src/styles/awards.css`, `src/styles/accueil.css` (couleurs de l'affiche passées aux réglages `--jaune-*`), `src/styles/recap-profil.css`, `src/styles/site.css`, `src/app/layout.tsx`, `src/app/globals.css`, `src/components/site/` (apparence.ts, ChoixApparence, BoutonApparence, ReposerApparence, EnTete), `src/components/comptes/Profil.tsx`, `src/components/ui/Icone.tsx` (lune), tests `apparence`.

**À savoir pour reprendre** : une nouvelle couleur d'écran passe par un réglage (`--fond`, `--jaune`…) ; si elle doit rester écrite en dur, ajouter son équivalent sombre dans `src/styles/sombre.css`. `jungles.css` et `contrat.css` (fils en cours) n'ont pas été touchés : leurs ajustements sombres sont dans `sombre.css`. Captures : `/mnt/project-files/captures/mode-sombre/`.
