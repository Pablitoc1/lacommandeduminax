# L'accueil des jeux

Demande du PO (19/12) : l'accueil de chaque jeu explique le jeu de façon ludique, donne envie de lancer une partie sans texte verbeux, et les commandes ne sont plus affichées en permanence.

Maquette cliquable (La course du rat, La file, La lucarne) : artifact `e620eb74-3f78-44fa-9b19-5372529cf81e` (« Accueil des jeux qui donne envie »). Copie des écrans dans ce dossier (`*.dc.html`). Validée par le PO le 19/12 (`docs/decisions/validees/2026-12-19-accueil-des-jeux.md`).

## Le modèle commun
1. **La vitrine joue toute seule.** Le fond de l'accueil, c'est le jeu qui se joue tout seul (le vrai moteur en pilote automatique quand le jeu en a un, sinon une manche jouée en quelques secondes). Chaque geste clé s'affiche en deux ou trois mots au moment où il arrive.
2. **Un titre, une phrase, un gros bouton.** Le reste est en petit (code de salon replié, classement résumé en une ligne).
3. **Les commandes derrière « ? ».** Un bouton rond « ? » ouvre la feuille « Comment jouer » (touches sur ordinateur, gestes ou boutons au doigt). On la retrouve aussi dans Pause. Rien n'est affiché en permanence pendant la partie.
4. **La première partie montre le geste au bon moment.** Juste avant le premier obstacle de chaque sorte, le geste à faire apparaît (doigt qui glisse, ou touche), puis plus jamais sur cet appareil.

Composants communs : `src/components/jeux/CommentJouer.tsx` (bouton « ? » et feuille), `src/components/jeux/Indice.tsx` (le geste de la première partie), `src/components/jeux/Vitrine.tsx` (légende qui suit la démo).
