# Brief · Le contrat

- **Statut** : idée choisie par le PO le 17/12 (`docs/decisions/validees/2026-12-17-le-contrat-garde.md`, `2026-12-17-contrat-regles.md`) ; à construire quand le PO le décide
- **Product Owner** : le PO
- **Concept et maquettes** : `docs/idees/2026-12-17-contrat-et-vraie-vie.md`, `docs/idees/maquettes/2026-12-17-top-3.html` (contrat sur le site), `docs/idees/maquettes/2026-12-17-contrat-vraie-vie.html` (vraie vie, validation)

## L'idée en une phrase
Le parrain confie en secret à un membre une cible et une chose à lui faire faire, sur le site ou dans la vraie vie, sans qu'elle s'en doute ; une fois le contrat rempli, la cible le découvre et porte le tampon.

## Pour qui
Les membres connectés. Sans compte, on ne voit rien (le jeu repose sur le secret et sur la bande).

## Parcours principal
1. **Accueil** : la carte « Le contrat » dans la rangée des jeux (depuis le 18/12, `docs/decisions/validees/2026-12-18-accueil-navigation.md`). Elle dit où on en est (« Demander un contrat », « Ta mission · 3 jours », « À toi de voter »…) et passe en premier quand quelque chose attend ; tout se fait sur `/contrat`.
2. **Demander un contrat**, quand on veut : le parrain tire une mission dans sa pile et une cible au hasard parmi les membres (jamais soi-même).
3. **Le contrat** : cible, mission, délai, sorte (« Sur le site » ou « Vraie vie »). Un seul bouton rouge selon le cas : « Accepter », puis « Envoyer la preuve » pour la vraie vie.
4. **Sur le site** : le site détecte tout seul l'action demandée (par exemple, la cible met telle carte dans telle ligne d'une tierlist). Le contrat est rempli dès qu'elle a lieu.
5. **Dans la vraie vie** : le tueur envoie une preuve (photo, vidéo courte ou une phrase). La cible est prévenue sur le site : « J'avoue » remplit le contrat ; « Je nie » ouvre un vote de 24 h à la bande, « Validé » ou « Pas validé », à la majorité des votants.
6. **Contrat rempli** : la cible découvre qui l'a eue ; tampon « Contrat rempli » sur sa figurine pendant 7 jours, partout où elle apparaît.
7. **Écrire un contrat** : chacun peut ajouter, en secret, des missions à la pile du parrain (sur le site ou vraie vie). L'auteur reste caché.
8. **Le tableau** : qui a rempli le plus de contrats, qui s'est fait avoir le plus.

## Version 1 : doit absolument y être
- Pile du parrain : missions écrites par les membres, en secret, plus une liste de départ écrite par l'équipe.
- Pas de rythme : on demande un contrat quand on veut.
- Contrats sur le site vérifiés automatiquement, au moins sur la Tierlist (placer une carte dans une ligne, créer une tierlist sur un sujet).
- Contrats de la vraie vie : preuve facultative, aveu de la cible ou vote de la bande en 24 h.
- Tampon sur la figurine de la cible, révélation du tueur, tableau.
- Garde-fous : jamais sur les votes des Jungles ; rien de dangereux, d'illégal, de payant ni d'humiliant devant des inconnus ; l'admin retire une mission de la pile ; la cible peut refuser une mission de la vraie vie qui la gêne vraiment (le contrat est alors remplacé, sans révéler le tueur).
- Aucun emoji, mobile d'abord, jamais de défilement pour lire et remplir un contrat, largeur utilisée sur ordinateur.

## Choix par défaut (le PO peut les changer d'un mot)
- Un contrat en cours à la fois par personne.
- 7 jours pour le remplir ; raté, la cible l'apprend sans savoir qui.
- Une mission tirée n'est pas resservie tant que la pile en a d'autres.

## Plus tard : ne pas faire maintenant
- Contrat bonus de vengeance après un contrat raté.
- Missions de la pile réutilisées par « La soirée du rat » et monnaie « Les billets du parrain » (idées du même lot, non choisies).

## Contraintes
- Aucun nouveau service externe. Preuves stockées sur notre serveur, comme les photos et vidéos des Jungles, visibles seulement des membres, supprimées après le vote.
- Le secret tient côté serveur : ni la cible ni les autres ne peuvent lire un contrat en cours.
- Les figurines et leurs têtes existent (`public/bande/`).

## Critères de réussite
- Demander un contrat, le lire et l'accepter prend moins de 30 secondes sur téléphone.
- Un contrat de Tierlist est détecté sans action du tueur.
- Le vote de la bande se fait en un toucher depuis l'accueil.
- Vérifié à 390 px, mouvements coupés en mode réduit.

## Questions ouvertes
- Aucune pour démarrer.
