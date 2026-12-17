# 17/12 12 h 51 · Claude (designer, dev front) · Accueil : figurine qui parle, affiche refaite

Tâche : `docs/taches/T-front-accueil-figurine.md` (retours du PO du 17/12, 10 h 40).

## Fait
- Plus de « Salut pseudo » : le titre de page est « La Commande du Minax » (caché), le pseudo reste sur le rond du profil. Tests mis à jour (`aide.ts`, `compte.spec.ts`, `accueil.spec.ts`).
- Affiche : titre en lettres d'enseigne (Bungee, OFL, 6,5 Ko, `public/polices/`), l'année sur une étiquette ; trois pistes montrées, le PO a choisi « Enseigne » (carte de décision, 11 h 10). Étapes en liste verticale à gauche.
- Figurine : un membre en entier, vrai modèle 3D dessiné en direct par le moteur du logo (`tetes3d.ts` accepte un cadrage et une toile en portrait). Phrase dans une bulle, au hasard à chaque visite ; un toucher fait parler le suivant. Sans 3D : sa photo ; mouvements réduits : immobile. Sur l'accueil seulement (`<Affiche figurine>`), pas sur `/jungles`.
- Phrases : `src/components/accueil/phrases.json` (le gobelin « Est-ce que t'as une tour ? », écrite comme elle se dit, à la demande du PO ; le garçon au chat « Habiboo »).
- Modèles : `docs/design/comptoir/figurines/cuire-corps.mjs` (LISEZMOI, « La figurine de l'accueil »). 79 et 67 Ko (au lieu de 145 et 120 au premier essai : tolérance 0,06, netteté 2, lumière notée moins finement ; rendu identique à l'œil).
- Tierlist (demande du chef) : lien dans le menu et ticket dans « Au comptoir », sans préchargement (son style et son code dépasseraient le poids des autres pages).
- Budget : accueil 400 Ko (décision du chef, 17/12), `budgets.spec.ts` et `budgets.md`.

## À savoir pour reprendre
- `.figurine` est déjà une classe globale (`site.css`, choix de photo de profil) : la figurine de l'accueil s'appelle `.perso`.
- Les pages connectées étaient déjà à 298-300 Ko sur `main` (plafond 300) : le code de la figurine, préchargé avec l'accueil, ajoute environ 3 Ko. Voir la PR pour le chiffre de GitHub.
- Mesure locale : le serveur autonome copie `public/` à la construction, recopier un modèle refait dans `.next/standalone/public/` ou reconstruire.
- Ajouter une phrase : une ligne dans `phrases.json` ; si le membre n'a pas encore de modèle, `node cuire-corps.mjs <id>` (3 à 6 min en session cloud).

Captures : `/mnt/project-files/captures/accueil-v2/` (avant : `/mnt/project-files/captures/accueil/`).
