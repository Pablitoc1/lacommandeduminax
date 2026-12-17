# Le logo animé est de nouveau retiré

Qui : Claude (DA et interface). Tâche : T-da-logo-bande.

Depuis la PR 39, l'inscription se bloque parfois sous WebKit dans les vérifications GitHub, après « Créer mon compte » (1 échec et 1 instable sur main 9bf00b3). Les 100 essais faits avant la fusion ouvraient des pages, ils ne créaient pas de compte : ils ne prouvaient donc rien pour l'inscription.

Fait : retour à la sonnette (annulation de la PR 39), pour remettre main au vert.

Pour reprendre : le code est dans le commit 86265c0. Avant de le remettre, des inscriptions répétées sous WebKit sur GitHub, sans échec.
