# Aucun bouton en simple texte souligné

Date : 18/12/2026. Décidé par le PO.

Ses mots : « Je veux aucun bouton ne soit juste un texte souligné je veux qu'il y'es une vrai da respecté partout dans la selection dans la suggestion dans les bonton partout. »

Ce qui change :
- Tout ce qui se touche a une forme : pilule, rond, ligne de liste ou case. Plus aucun texte souligné cliquable.
- Une seule famille de boutons, décrite dans `docs/design/comptoir/README.md` (« Les boutons ») : rouge (l'action de l'écran), contour, discret (pilule teintée de la couleur du texte), rond (icône seule), petit.
- Un test navigateur (`tests/navigateur/boutons.spec.ts`) vérifie qu'aucun bouton ni lien n'est souligné sur les pages publiques et connectées.
