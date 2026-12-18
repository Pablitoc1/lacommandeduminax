# Le nain et les 5 questions, construit sur le site

Qui : Claude (dev-back, dev-front, testeur), fil « Maquetter Le nain et les 5 questions ».

## Fait
- Le jeu complet sur les salons temps réel de La balance : accueil « Défier » (membres en ligne), salon avant le duel (code, Inviter, réglages de l'hôte), cinq questions avec chrono, révélation, fin et revanche. Sans compte par le lien.
- Bandeau « X te défie au nain » sur tout le site pour l'invité (membres connectés, hors jeux).
- Carte « Le nain et les 5 questions » dans le carrousel et l'écran Jeux, avant La course du rat.
- Musique : l'ambiance « nain » du fil son (PR 64), branchée sur `/jouer/nain` et dans le salon. Aucune musique composée ici.
- Tests : moteur (points, réponse cachée, compte à rebours, chrono, abandon, défis, revanche, présence) et deux parcours navigateur (duel complet à deux appareils, défi entre membres).

## Fichiers
Voir `docs/taches/T-nain-5-questions.md`. La maquette (`docs/design/nain-5-questions/`) n'a pas changé ; son README note ce qui diffère sur le site.

## Pour reprendre
- `docs/etat.md` est au chef : y ajouter le jeu et la présence en ligne.
- La présence et les salons sont en mémoire : un redémarrage du serveur les efface (comme La balance).
- L'énoncé n'est envoyé qu'à l'ouverture de la question (`vue()` dans le moteur, minuteur `ouvre` dans `poser`).
