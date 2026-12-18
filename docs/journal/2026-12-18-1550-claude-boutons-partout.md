# 18/12, 15 h 50 · Claude (designer, dev-front) · Boutons : une vraie DA partout

Demande du PO : aucun bouton en simple texte souligné, une DA respectée partout (boutons, sélections, suggestions). PR #53, tâche `T-da-boutons-partout`.

## Fait
- Inventaire (code et pages réelles, 390 et 1280 px) : 27 boutons `.bouton.texte` soulignés, le lien souligné des sources du catalogue, celui de la course du rat, « Tout voir » de l'accueil en texte nu.
- `composants.css` (site et copie du design system) : `.bouton.texte` devient le bouton discret, une pilule teintée par `color-mix(currentColor 10%)` qui suit toutes les sections (jaune, ardoise, contrat, sombre) ; il ne vire plus au rouge à l'appui. Ajouts : `.bouton.petit`, `.lien` (pilule dans une phrase), survol et appui des pastilles, survol des segments (balance, contrat).
- `site.css` : `.lien` souligné retiré ; `.bouton.self-start` / `.self-center` se calent aussi dans une grille.
- « Tout voir » en pilule (zone de toucher de 44 px) ; croix des erreurs des salons en `.rond`.
- README du design system : règle 7 et tableau « Les boutons ». Décision : `docs/decisions/validees/2026-12-18-aucun-bouton-souligne.md`.
- Test navigateur `tests/navigateur/boutons.spec.ts`.

## Vérifié
Lint, types, 303 tests unitaires, 89 tests navigateur (ordinateur) passés. Captures avant/après : `/mnt/project-files/captures/boutons/`.

## Pour reprendre
Les fils inscription, profil et réglages réécrivent leurs écrans en parallèle : ils héritent du nouveau `.bouton.texte` sans rien changer.
