# Brief · The Jungles 2026

- **Statut** : réécrit le 16/12/2026 sur l'archive The Jungles, à relire par le PO (`docs/decisions/a-trancher/2026-12-16-vision-et-brief-the-jungles.md`)
- **Product Owner** : le PO
- **Objectif de date** : pas de date fixe, la qualité d'abord
- **Nom** : The Jungles, 2e édition (2025 = 1re, faite hors du site)
- **Référence** : l'archive `docs/reference/the-jungles-2026/` (questions.json, lastyear.json, parcours dans assets/app.js). C'est une prémisse, pas la cible : on garde ses meilleures idées, on dépasse le reste.

## L'idée en une phrase
Chacun raconte son année en répondant à un questionnaire par thèmes ; les réponses de tous forment les classements de la bande, révélés lors d'une cérémonie partagée sur Discord, puis gardés en mémoire d'année en année.

## Pour qui
La bande d'amis du PO, surtout sur téléphone. Inscription ouverte : toute personne qui crée un compte participe.

## Parcours principal
1. **Entrée** : créer un compte (passkey ou mot de passe), 2 écrans maximum avant la première question.
2. **Questionnaire** : 37 questions, 10 thèmes (Ton année, Musique, Séries, Anime et manga, Cinéma, Jeux vidéo, Culture et internet, Ton moment, Top 2026, Et 2027 ?). Une question par écran, progression par thème, enregistrement automatique, « Passer » ou « Suivant ». Sous chaque question : « l'an dernier ».
3. **Formats de réponse** : top 3 (ou un seul choix) avec recherche d'œuvres, propositions des autres et ajout libre ; note de 1 à 10 ; un mot ; choix et choix multiple ; un membre de la bande ; un moment (photo ou vidéo et texte).
4. **Récap** : toutes ses réponses par thème, chacune ramène à sa question ; réponses modifiables jusqu'à la clôture, non obligatoires.
5. **Classements** : points par position, 5 nommés par question, ex æquo acceptés, pas de vote pour soi.
6. **Cérémonie** : diaporama plein écran partagé sur Discord : les 5 nommés, puis le podium révélé un par un ; notes, nuage de mots, mur des moments, prédictions de l'an dernier (« qui avait vu juste ? »).
7. **Après** : palmarès, image téléchargeable, historique de toutes les éditions.

## Version 1 : doit y être
Comptes ; une édition (pas de groupes) ; questionnaire complet et ses 7 formats ; propositions visibles ; récap ; classements ; coulisses de l'organisateur (qui a participé, ouvrir, clore, publier) ; cérémonie 16:9 ; palmarès et image ; import de 2025 ; mobile d'abord, aucun emoji.

## Plus tard : ne pas faire maintenant, mais ne pas bloquer
Réactions, « mon année », prédictions vérifiées par vote, souvenirs hors des Awards, groupes, tier lists, partage d'œuvres, mini-jeux.

## Contraintes
- Indépendant (voir `AGENTS.md`) : polices, images et extraits passent par notre serveur.
- Photos trop grosses réduites, jamais refusées.
- Règles de conception du PO (`docs/decisions/validees/2026-12-16-regles-de-conception.md`).

## Critères de réussite
- 5 comptes font tout le parcours sur téléphone, sans aide.
- Aucun compte ne voit ce qui doit rester secret (vérifié par des tests automatiques).
- Premier écran en moins de 2,5 s en 4G.
- La cérémonie se lit bien sur un partage Discord.

## Questions ouvertes
Voir `docs/decisions/a-trancher/` : questionnaire unique, secret et signé, revoir ses réponses, barème, sources du catalogue, ce qu'on voit sans compte, cérémonie, vidéos, DA finale.
