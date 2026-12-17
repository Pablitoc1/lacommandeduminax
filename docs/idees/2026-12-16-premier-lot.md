# Premier lot · rendre le site plus vivant, et des jeux sans compte

**Écarté par le PO le 17/12/2026** : pas assez innovant, rien à construire maintenant. Ne pas reproposer ces idées.

*R&D, 16/12/2026. Point de départ : le PO trouve le site encore peu fluide et peu vivant, et veut des parties jouables sans compte (`validees/2026-12-16-parties-sans-connexion.md`). Aucune idée ci-dessous ne demande de service externe.*

## 1. Des écrans qui s'enchaînent
- **Ce que voient les amis** : d'une question à l'autre, l'écran glisse au lieu de clignoter ; la carte d'une œuvre s'agrandit quand on l'ouvre ; le nommé révélé vole jusqu'au podium.
- **Pourquoi** : c'est le « peu fluide » du PO. Next.js 16 sait animer le passage d'une page à l'autre avec ce que le navigateur fait déjà ([guide Next.js](https://nextjs.org/docs/app/guides/view-transitions)).
- **Taille** : petite à moyenne.
- **Ce qu'il faut** : les écrans existants et les réglages de vitesse du comptoir (`--vite`, `--pose`), déjà coupés en mode « mouvements réduits ».

## 2. L'accueil avec la bande
- **Ce que voient les amis** : en arrivant, les têtes de la bande alignées sur le comptoir ; celles qui ont déjà répondu cette semaine sont allumées, les autres dorment ; un toucher sur une tête la fait tourner.
- **Pourquoi** : l'accueil actuel est un titre et deux boutons. Voir qui manque à l'appel crée la petite pression qui fait remplir le questionnaire, comme dans le groupe Discord.
- **Taille** : moyenne.
- **Ce qu'il faut** : figurines et logo qui tourne (déjà là), la liste de qui a participé (déjà vue par l'organisateur). Montrer qui a répondu à tous : décision du PO.

## 3. L'affiche floue (jeu du jour, sans compte)
- **Ce que voient les amis** : chaque jour une affiche très floue d'une œuvre du palmarès de la bande ; six essais, l'image se précise à chaque erreur ; on partage son score.
- **Pourquoi** : le principe de Framed, qui a fait jouer des millions de gens après Wordle ([Framed](https://www.gamesradar.com/framed-wordle-clone-for-movies)), mais avec les œuvres de la bande : « c'était ton anime de l'année, et tu le trouves pas ».
- **Taille** : moyenne.
- **Ce qu'il faut** : catalogue d'œuvres et affiches servies par notre serveur, palmarès 2025. Pas les sons de Deezer (images à ne pas garder) ; films seulement quand TMDB sera branché.

## 4. Les pronostics de la cérémonie
- **Ce que voient les amis** : une fois le vote clos, chacun parie sur le gagnant de chaque catégorie parmi les 8 nommés ; à la fin de la cérémonie, le diaporama sacre le meilleur devin.
- **Pourquoi** : chacun a un enjeu à chaque révélation, même dans les catégories où il n'a pas voté. C'est le principe des pronostics entre amis le soir des Oscars.
- **Taille** : moyenne.
- **Ce qu'il faut** : les nommés et le diaporama existent ; il manque un écran de pari et une diapo finale.

## 5. La sonnette pendant le show
- **Ce que voient les amis** : pendant la cérémonie sur Discord, chacun a sur son téléphone la sonnette rouge ; quand il la tape, elle sonne sur l'écran partagé, avec sa tête.
- **Pourquoi** : le téléphone comme manette pendant un écran partagé, c'est ce qui fait marcher les jeux Jackbox ([Jackbox](https://www.jackboxgames.com/how-to-play)). La sonnette est déjà le bouton d'action du comptoir.
- **Taille** : moyenne.
- **Ce qu'il faut** : le diaporama et le temps réel de notre serveur. C'est une première « réaction » : elles sont prévues après la V1 (`validees/2026-12-16-reactions-plus-tard.md`).

## 6. Arrête la tête (sans compte)
- **Ce que voient les amis** : le logo tourne de plus en plus vite ; on tape pour l'arrêter sur une tête précise ; un tableau des meilleurs temps.
- **Pourquoi** : trente secondes de jeu, idéal pour la page sans compte et pour un lien envoyé dans le groupe. Fait vivre le logo voulu par le PO.
- **Taille** : petite.
- **Ce qu'il faut** : le logo qui tourne (déjà là). Le tableau des scores demande un compte, le jeu non.

## 7. Tier list de la semaine
- **Ce que voient les amis** : chaque semaine un thème (les animes de 2025, les sons de la bande) ; chacun classe de S à D en glissant les affiches ; on voit ensuite la tier list moyenne de la bande et le plus grand désaccord.
- **Pourquoi** : les tier lists sont dans la vision ; une par semaine, courte, garde le site vivant entre deux éditions des Jungles.
- **Taille** : grosse (un brief).
- **Ce qu'il faut** : comptes, catalogue d'œuvres, les réponses des éditions comme thèmes.

## Top 3
1. **Des écrans qui s'enchaînent** : répond directement au « peu fluide », vite fait, profite à tout le site.
2. **Les pronostics de la cérémonie** : rend le show Discord plus intense pour tout le monde, prêt pour cette édition.
3. **L'affiche floue** : le premier jeu sans compte, nourri par les goûts de la bande, une raison de revenir chaque jour.
