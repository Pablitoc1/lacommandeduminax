# Récap 2025 : retours du PO (toutes les propositions, affiches des jeux, titres en gros)

- Qui : Claude (dev-front, dev-back), fil « Créer le récap perso façon Wrapped ».
- Demande (le PO, 17/12 13h11) : toutes les propositions de 2025 dans le récap, pas seulement le top (il n'y avait pas de vrai classement) ; affiches des jeux trop laides ; partout, une œuvre sans affiche montre son titre en gros au milieu.
- Fait :
  - `bande.ts` : sans classement réel (aucun vote compté), chaque question devient un mur de toutes ses propositions (écran `mur`, sans rang), mots, mood, paris et prédictions compris ; accroche « Toutes vos propositions, thème par thème ». Les éditions classées gardent leurs podiums.
  - Steam : `imagesSteam(id)` demande au magasin (IStoreBrowseService/GetItems, même service Steam) l'adresse réelle de la jaquette 600 × 900 (les jeux récents la rangent dans un dossier à part) ; plus jamais la vignette 231 × 87. Le cache des images Steam est renouvelé (clé « #2 »).
  - Couverture sans affiche, titre en gros centré : `couverture.ts` (`classeTitre`), `Candidat.tsx` (Pochette), `ChoixCandidats.tsx` (Visuel), `jungles.css`, `recap.css`, `src/server/recap/image.tsx`. La cérémonie le faisait déjà ; la Tierlist a son propre rendu (signalé à son fil).
- Tests : `catalogue.test.ts` (jaquette Steam à l'adresse du magasin). Budgets de poids : mêmes chiffres en local sur main et sur la branche (écart connu du local).
- À savoir : le dépôt repasse en privé pendant la bascule vers le nouveau dépôt public : pas de vérifications GitHub ni de préprod d'ici là ; la PR sera reprise à la bascule.
