---
responsable: claude (testeur)
statut: en relecture (PR 91)
dépend de: rien
branche: claude/project-thread-3vn9n7
---
# Remettre au vert les tests Safari (iPhone)

Les tests Safari ne bloquent pas la fusion, mais doivent être verts avant la production
(`docs/decisions/validees/2026-12-16-safari-avant-la-production.md`). Rouges sur `main` depuis le 18/12 au soir.

## Causes trouvées
- Le décor de Noël (PR 69) : la neige qui tombe, dessinée sans carte graphique par le Safari des tests, fait passer
  les pages de 50 à 15-20 images par seconde ; certaines ne finissent plus de charger (délai de 30 s dépassé).
  Mesures pièce par pièce sur GitHub : la guirlande, la scène du bas, les images de fond et la 3D n'y sont pour presque rien ;
  une neige en image, à pas (`steps()`), sans `will-change` ou sur la moitié de l'écran ne suffit pas.
- Tests périmés : accueil du téléphone allégé le 19/12 (avancement et date sur la page The Jungles), accueil plein écran
  du Contrat, envoi du temps passé au départ de l'inscription.
- Vrai défaut : bouton retour de « Toutes les tierlists » à 42 px au téléphone.

## Fait
- `playwright.config.ts` : suite principale décor coupé (`sansDecor`, comme le réglage « Décor de saison ») ;
  `periodes.spec.ts` repart des réglages par défaut et teste le décor.
- `src/styles/composants.css` : `.rond` ne rétrécit plus.
- `admin.spec.ts`, `propositions.spec.ts`, `iphone.spec.ts`, `temps-passe.spec.ts` mis à jour.
