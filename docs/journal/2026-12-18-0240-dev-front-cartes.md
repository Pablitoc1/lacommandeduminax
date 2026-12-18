# 18/12, 2 h 40 · dev-front · système de cartes du récap (chantier B)

## Fait
Les composants du récap en cartes, fidèles à la maquette validée (`docs/design/recap/v3/maquette.html`), sur les données d'exemple (`paquetExemple`).

- `src/components/cartes/Carte.tsx` : la carte 4:5 (en haut The Jungles une seule fois, titre, héros œuvre / éventail / chiffre / figurine, mots, trois lignes, pied figurine + pseudo + La Commande du Minax), la carte de l'année, la carte fermée, le dos (`DosCarte`). `cacherSecrets` remplace une réponse secrète par « Secret ».
- `src/components/cartes/Paquet.tsx` (client) : en-tête, carte au centre qu'on glisse, la main, Détails (tiroir sur la carte), Télécharger, Partager (feuille de partage du téléphone avec le PNG, sinon téléchargement), Tout exporter (toutes les cartes, ticket, PDF, interrupteur des secrets éteint par défaut). Ordinateur : main en grille, flèches, détail à droite. Flèches du clavier, Échap. Une carte `nouvelle` arrive face cachée une fois (retenu sur l'appareil).
- `src/components/cartes/Detail.tsx` : le détail d'une carte et le ticket.
- `src/components/cartes/EventailCartes.tsx` : les trois cartes en éventail de l'écran de fin des nominations.
- `src/components/cartes/NomJungles.tsx`, `Couverture.tsx`, `icones.tsx`.
- `src/styles/cartes.css`.

## Le bug vu par le PO (écran de fin)
Le grand titre de l'écran (`.fin .jungles`) changeait aussi le titre des cartes de l'éventail. Ici tout est préfixé `kc-`, et la carte fixe elle-même la taille de son titre (`.kc-carte .kc-haut .kc-jungles`, unités de la carte) : un style de la page ne la change plus. Le grand titre d'écran est `<NomJungles forme="grand">`.

## Pour reprendre (chantier E)
- `<Paquet paquet={...} retour="/profil" />` dans une page serveur. `exportBase` (texte) remplace au besoin `/api/editions/<id>/cartes` ; `?tous=1` et `?secrets=1` sont ajoutés tout seuls.
- Écran de fin : `<NomJungles forme="grand" .../>` puis `<EventailCartes paquet={...} />` (Musique, carte de l'année, Séries par défaut).
- Repères des tests (fil testeur) : `data-carte`, `data-cachee`, `data-edition`, `data-pied`, `data-secret` ; boutons Partager, Télécharger, Tout exporter, Détails / Le ticket / Retourner ; interrupteur « Montrer mes réponses secrètes » ; nav « Les cartes ».
- Captures : `/mnt/project-files/captures/recap-cartes/`.
