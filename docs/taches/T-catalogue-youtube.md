# T-catalogue-youtube · Proposer des vidéos et des chaînes YouTube

- Responsable : Claude (dev-back)
- Statut : fait, éteint tant que la clé YouTube n'est pas sur le serveur
- Demande : le PO, 17/12 10h21 (« rajouter une connexion à youtube pour pouvoir rajouter des chaines et vidéos »)

## Ce qui est fait
- « Culture & internet » (Brainrot de l'année, Ta découverte) : la recherche propose des vidéos et des chaînes YouTube, avec miniature, chaîne et année. Le texte libre reste possible.
- Un lien YouTube collé (vidéo, Short, chaîne, @pseudo) donne directement la bonne vidéo ou chaîne.
- Les miniatures apparaissent partout où passent les œuvres : propositions, nommés, vote, cérémonie, palmarès.
- Tout par notre serveur (`src/server/catalogue/sources/youtube.ts`), clé `YOUTUBE_CLE` jamais envoyée au navigateur (en-tête, pas dans l'adresse).
- Conditions de YouTube : miniatures relayées telles quelles, jamais gardées ; titres relus après 25 jours (`rafraichirYoutube`) ; lien vers les conditions de YouTube à côté des résultats.
- Quota gratuit (10 000 unités par jour, 100 par recherche) : une recherche sert vidéos et chaînes, 90 requêtes par 24 h au plus, cache 6 h.

## Reste
- Le PO : créer la clé (pas-à-pas dans le fil), puis `sudo minax-secret preprod YOUTUBE_CLE`.
- Vérifier sur la préprod (googleapis.com joignable depuis le serveur).
