# Rapport du 16/12 : iPhone et poids des pages

*Testeur. Mesuré en local (serveur de production construit, vraie base), écran de 390 px. Budgets : `budgets.md`.*

## Ce qui passe
- Vitesse : premier affichage en 0,65 s sur un téléphone moyen simulé, aucun décalage de mise en page, blocage de 60 à 80 ms.
- Toutes les cibles font au moins 44 px, tous les champs 16 px (pas de zoom forcé sur iPhone), zoom permis, aucun défilement de côté, aucun emoji, rien ne tourne en boucle en mouvements réduits.
- CSS 8 Ko et polices 26 Ko : très légers.

## Ce qui cassait
| Gravité | Problème | Statut |
|---|---|---|
| gênant | Au téléphone, la fin des pages connectées passait sous le menu du bas : sur le profil, « Se déconnecter » était à moitié caché. La marge du bas prévue pour le menu était écrasée par une classe Tailwind (`pb-10`) du `<main>`. | corrigé dans cette PR (`src/app/(site)/layout.tsx`, `src/styles/site.css`) |
| gênant | Avec un long pseudo (le site en permet 30 caractères), « Salut … » élargissait l'accueil : défilement de côté sur iPhone, trouvé par Safari dans les vérifications de GitHub. | corrigé dans cette PR (`src/styles/site.css` : les titres passent à la ligne) ; le test se fait avec un pseudo de 30 caractères |
| détail | `/jungles` sans édition ouverte n'a pas de titre de page (h1) pour les lecteurs d'écran. | signalé (dev-front) |

## Poids : où il part
Avec le logo, toutes les pages pesaient entre 334 et 356 Ko au premier affichage, pour un maximum de 300 Ko. Le logo a été retiré de `main` (PR 36, il bloquait Safari) : les pages pèsent maintenant 190 à 214 Ko, et le plafond bloquant est descendu à 300 Ko.

| Poste | Ko | Remarque |
|---|---|---|
| JavaScript | 151 à 160 | socle React et Next.js surtout (environ 120 Ko) |
| Logo (images) | 137 | deux bandes de 30 vues (3 360 × 112 px) de 66 Ko chacune, pour un logo affiché en 56 px |
| Polices | 26 | deux graisses |
| Page, CSS, préchargements | 20 à 30 | |

Sur la durée, le logo charge une nouvelle tête toutes les 3 s : **environ 620 Ko en 20 s** à la première visite (puis gardé en cache).

## Allègements proposés (pour le retour du logo)
1. **Logo, le plus gros gain** : 15 vues par tour au lieu de 30 et un WebP moins lourd (viser 20 à 25 Ko par tête) ; charger la tête suivante seulement si l'onglet est visible ; image fixe sur les pages de compte. Il doit rester sous 60 Ko d'images au premier affichage, sinon la vérification échoue. Gain estimé sur la durée : environ 450 Ko.
2. Ensuite seulement, le JavaScript : vérifier qu'aucune page publique ne charge de code réservé aux connectés (passkeys, admin). Gain faible, à mesurer avant.

## Ce qui n'a pas été vérifié ici
WebKit (Safari) ne tourne pas dans la session cloud : les tests iPhone ont été joués en Chromium avec l'écran d'un iPhone 14, et tournent en vrai WebKit dans les vérifications automatiques de GitHub. Pas de mesure sur la préproduction (non joignable depuis la session) ; Caddy y compresse en zstd ou gzip, donc les chiffres en ligne devraient être proches ou un peu meilleurs.
