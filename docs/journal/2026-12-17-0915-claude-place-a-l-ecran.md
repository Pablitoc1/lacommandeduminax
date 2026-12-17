# 17/12 9h15 · Claude (designer, interface) · Place à l'écran

**Fait**
- Téléphone : haut du site compact pendant les questions, nom du thème et barre de questions sur une ligne, titre et assiette plus petits, recherche collée en haut quand on fait défiler. Les idées remontent d'environ un quart d'écran.
- Ordinateur (dès 64rem) : page plus large (76rem), l'assiette à côté du titre, le mur d'affiches sur toute la largeur.
- Grands écrans (dès 88rem) : `Spectateurs.tsx`, deux figurines de la bande dans les marges (deux autres à chaque thème), elles dansent quand on ajoute un choix. La page passe à 72rem pour leur laisser la place. Rien n'est chargé en dessous de 88rem.

**Fichiers** : `src/components/jungles/Questionnaire.tsx`, `Nommes.tsx`, `Spectateurs.tsx`, `src/styles/jungles.css`, tâche T-front-interface-usage, décision du jour.

**À savoir** : la mise en page de `.questionnaire` est maintenant dans jungles.css (plus de classes Tailwind sur la racine, sinon elles gagnent sur la grille ordinateur). Captures : /mnt/project-files/captures/interface/espace-*.
