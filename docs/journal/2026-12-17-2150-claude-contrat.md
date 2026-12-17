# 17/12, 21 h 50 · Construction du contrat

**Qui** : Claude (dev-back, dev-front, testeur).

**Fait** : le jeu complet. Pile du parrain (31 contrats de départ sans prénoms, plus ceux écrits par les membres, auteur jamais affiché), tirage d'une cible et d'une mission, un contrat à la fois, 7 jours. Contrats de la vraie vie : preuve (photo, vidéo ou phrase), la cible avoue ou nie, sinon la bande vote 24 h. Contrats du site : détectés tout seuls quand la cible classe ou crée une tierlist. Page `/contrat`, écran `/contrat/ecrire`, pile admin `/contrat/pile`, widget d'accueil, onglet de menu, tampon « Eu » sur l'avatar.

**Fichiers** : voir `docs/taches/T-contrat.md`. Migration `0012_contrat`.

**Tests** : 10 tests unitaires (`contrat.test.ts`), 211 en tout ; navigateur ordinateur 61 passent, 2 ignorés (dont `contrat.spec.ts` : rien pour un visiteur, parcours complet sans défiler à 375, 390 et 1280 px, écrire et retirer).

**À savoir pour reprendre** : les échéances avancent à chaque lecture (`avancer()` dans `src/server/contrat/service.ts`), sans tâche planifiée. Les choix par défaut sont listés dans la tâche, à confirmer par le PO. Le widget d'accueil sur téléphone passe en deux tuiles côte à côte avec la Tierlist.
