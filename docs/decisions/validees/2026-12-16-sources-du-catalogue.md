---
statut: validée
date: 2026-12-16
obtenue par: claude
validée par le PO: oui (16/12, 15 h 37, « Go »)
---
# Sources externes du catalogue d'œuvres

Question posée : brancher des catalogues extérieurs pour avoir les affiches et les suggestions dans la recherche ? Recommandation : Deezer (musique), AniList (animes), Steam (jeux), Open Library (livres), gratuits et sans compte ; TMDB (films et séries) ensuite, quand le PO aura créé un compte gratuit.

Réponse du PO : « Go ».

Décision :
- Branchés : Deezer, AniList, Steam, Open Library. TMDB est prêt dans le code et s'allume dès que son jeton est posé sur le serveur (`TMDB_JETON`).
- Tout passe par notre serveur : le navigateur ne contacte jamais un catalogue, ni pour chercher ni pour les images. Aucune information sur la personne qui cherche n'est transmise.
- Une œuvre n'entre dans notre table `oeuvre` que lorsqu'un membre la choisit. Les images d'AniList, Steam, Open Library (et TMDB) sont réduites et gardées sur notre serveur ; celles de Deezer, qui interdit de les garder, sont relayées à chaque affichage sans être écrites sur le disque.
- Les suggestions préparées par l'équipe reçoivent leur image une fois, cherchée dans le bon catalogue.
- Attribution : le nom de chaque catalogue utilisé, avec un lien, sous les résultats ; la phrase imposée par TMDB quand il sera allumé.
- Si un catalogue tombe, la saisie à la main reste toujours possible.
- Remplace la recommandation précédente (« Deezer seulement pour les extraits pendant la cérémonie ») : les extraits audio restent pour plus tard.
