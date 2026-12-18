# Accueil et navigation : Accueil, Jungles, Jeux

*Proposition du 18/12/2026 (designer), en attente du feu vert du PO. Rien n'est construit.*

Maquette cliquable (téléphone 390 x 664 et ordinateur 1280 x 720, clair et sombre) : canvas Claude `32e58c10-e967-4b7f-8ffb-1cf76f7993df` (https://claude.ai/artifact/7HXXkKCBYEfRjuhWg5HJ5t).

## Pourquoi
Le PO trouve l'accueil et le menu trop compliqués. Chaque jeu a ajouté un widget de forme différente et un onglet : l'accueil se recompose à chaque combinaison (règles `:has()` de `accueil.css` selon la présence du contrat, de La balance…) et le menu grandit à chaque jeu.

## La proposition
1. **Trois onglets** : Accueil, Jungles, Jeux. Le contrat et la Tierlist quittent le menu. Admin passe dans le profil (menu de l'avatar). Sur la page d'un jeu, l'onglet Jeux reste allumé.
2. **Accueil** : l'événement à l'affiche (aujourd'hui les Jungles) avec une seule action rouge, puis le carrousel « Jeux » et « Tout voir ». « Revoir 2025 » quitte l'affiche et va dans l'onglet Jungles.
3. **Une carte de jeu unique** : même format sur l'accueil (petite) et dans Jeux (grande) : illustration, nom en Bungee, état (« Ta mission · 3 j », « Créer un salon », « Bientôt »). Chaque jeu garde sa matière (contrat noir, Tierlist ardoise, La balance blanche, La file en pointillés tant qu'elle n'existe pas). Les jeux où l'on a quelque chose à faire passent en premier (point jaune). Pas de bouton rouge dans les cartes : le rouge reste à l'affiche.
4. **Écran Jeux** : un champ « Code d'une partie » unique pour rejoindre n'importe quel salon en direct (La balance, La file…), puis la grille de toutes les cartes.

## Pour la suite
- Un nouveau jeu = une entrée de plus dans une liste (carte + lien) : ni l'accueil ni le menu ne changent.
- Un futur événement prend la place de l'affiche sur l'accueil ; l'onglet Jungles pourra devenir « Événements » quand il y en aura deux.
- Tient sans défiler sur iPhone (390 x 664 utiles) et sur ordinateur 1280 x 720.
