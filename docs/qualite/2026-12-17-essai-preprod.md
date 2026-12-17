# Essai réel de la préproduction, avec et sans compte

17/12/2026, 11 h (heure de Paris). Version en ligne : `main` au commit 03ae534 (#76). Navigateur intégré de l'app Claude sur le Mac du PO, en ordinateur (1024 px) et en téléphone (390 px).

## Ce qui a été fait
- Comptes `claude-test` et `claude-admin` créés par l'inscription normale (mot de passe). Inscription, déconnexion et reconnexion par mot de passe : OK.
- Recherche YouTube dans « Brainrot de l'année » : « squeezie » donne 8 résultats avec image (la chaîne SQUEEZIE, des vidéos, la chaîne des rediffusions). Choix de la chaîne : enregistré, toujours là après rechargement, puis retiré. Lien `https://www.youtube.com/@Squeezie` collé : la chaîne est reconnue. La clé YouTube est donc bien en service sur la préproduction.
- Parcours visiteur : accueil, `/jungles`, `/historique`, `/historique/<id>`, `/profil`, `/admin`, `/ceremonie`. Toutes les pages répondent (200), aucune erreur ; les pages réservées affichent « Connecte-toi pour continuer » avec les boutons de connexion et d'inscription.
- Question à 390 px : rien ne déborde, idées visibles sous le champ de recherche.

## Gênant
| # | Écran | Problème | Propriétaire |
|---|---|---|---|
| G1 | Connexion et inscription | **Corrigé (PR suivante) : `?suite=` ramène à la page demandée.** Après connexion, on revient toujours à l'accueil, jamais à la page demandée. Un ami qui ouvre depuis Discord un lien vers le palmarès ou une question doit retrouver la page lui-même. Les formulaires appellent `rechargerVers("/")` (`src/components/comptes/FormulaireConnexion.tsx`, `FormulaireInscription.tsx`) et le bouton « Se connecter » des pages réservées n'indique pas d'où l'on vient. | dev-front |

## Détails
| # | Écran | Problème | Propriétaire |
|---|---|---|---|
| D1 | `/ceremonie` sans compte | **Corrigé : le haut du site revient quand il n'y a rien à projeter.** Pas d'en-tête : seul « Connecte-toi pour continuer », sans logo ni moyen de revenir à l'accueil autrement que par les boutons. | dev-front |
| D2 | Accueil visiteur, 390 px | **Corrigé (`align-content:start`).** Dans la piste des étapes, « Voter » est plus haut que « Proposer » et « Cérémonie », car « Parmi les nommés » passe sur deux lignes. | dev-front |
| D3 | Résultats de recherche YouTube | **Corrigé : sous-titre « Chaîne ».** La chaîne et les vidéos ont la même carte : rien n'indique que « SQUEEZIE » est une chaîne (les vidéos ont « SQUEEZIE · 2026 », la chaîne n'a pas de sous-titre). | dev-front |
| D4 | En-tête | **Fausse alerte : l'un des deux est toujours masqué (`display:none`), un lecteur d'écran n'en annonce qu'un.** Deux blocs « Navigation principale » dans l'arbre d'accessibilité (ordinateur et téléphone) ; un lecteur d'écran les annonce deux fois si les deux sont visibles pour lui. | dev-front |

## Question produit (pour le PO)
Sans compte, on ne voit que l'accueil : l'historique et les palmarès passés demandent la connexion. Avec l'inscription ouverte c'est peu gênant (s'inscrire prend 10 secondes), mais un palmarès partagé sur Discord ne s'ouvre pas pour quelqu'un qui n'a pas de compte. À trancher plus tard si besoin.

## Les comptes de test et les vrais résultats
Voir `docs/qualite/tester-la-preprod.md` : sans effet sur la production (base séparée) ; en préproduction ils comptent comme tout membre, on les désactive depuis l'admin s'ils gênent.
