# La vitesse ressentie remplace le plafond de poids

*Date : 17/12/2026. Décidé par le PO.*

## Les mots du PO
« je pense que cette limite n'est pas très pertinente il faut réévaluer quelque chose de plus interressant », puis, sur la proposition de Claude : « go pour A » (vitesse ressentie sur téléphone), et « c'est pas à moi de faire le test téléphone 4G etc tu te débrouille ».

## Ce qui change
- Une PR n'est plus bloquée par le poids en Ko (300 par page) : il reste affiché dans le rapport, pour information.
- Elle est bloquée si une page, publique ou connectée, sur un téléphone moyen simulé en 4G lente, met plus de 2,5 s à afficher son contenu principal, saute à l'écran (CLS > 0,1) ou tarde à réagir au toucher (blocage > 300 ms).
- Tout est automatique, dans les vérifications GitHub. Claude règle les seuils lui-même et prévient le PO simplement.

Détail : `docs/qualite/budgets.md`, tests : `tests/navigateur/budgets.spec.ts`.
