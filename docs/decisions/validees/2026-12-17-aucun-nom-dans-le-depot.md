# Aucun nom réel dans le dépôt

date : 17/12/2026
validée par le PO : oui (« il faut aussi enlever nos noms de git », puis « je ne veux aucun nom sur git », 17/12 vers 12 h 15 ; option « Nouveau dépôt public propre » choisie à 12 h 20)

## Décision
- Aucun prénom, nom ou e-mail réel dans les fichiers du dépôt, ni dans son historique, ni comme auteur des commits.
- Les figurines portent le nom de leur rôle (nain, gobelin, chat, parrain, randonneur, coureur, gorille, ours, durag). Les prénoms affichés aux amis sont lus sur le serveur, dans le réglage `BANDE_PRENOMS` (`src/lib/bande.ts`), jamais écrits dans le dépôt.
- Dans les documents, le Product Owner s'appelle « le PO ».
- L'ancien dépôt repasse en privé (fait par le PO le 17/12) et garde tout l'historique. Un nouveau dépôt public repart d'un seul commit, sans aucun nom.

## Pourquoi
Le dépôt est devenu public pour les vérifications automatiques gratuites. Réécrire l'historique de l'ancien ne suffisait pas : GitHub garde les anciennes versions dans les pull requests.

## Conséquences
- Toute nouvelle PR : aucun prénom (les tests et les données d'exemple utilisent les rôles ou des prénoms inventés).
- Un texte de l'archive qui cite quelqu'un écrit le rôle entre accolades : « Le mariage de {gobelin} ».
- Le nom affiché du compte GitHub propriétaire et l'e-mail des commits ne doivent pas être un vrai nom.
