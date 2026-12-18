# Récaps en cartes (v3) · proposition du 18/12/2026

Demande du PO (18/12) : les récaps (le sien, en fin de nominations et dans le profil, et « Revoir 2025 ») font « diapo à l'ancienne », 2025 ressemble à une liste. Il veut de vraies cartes avec une belle DA, une navigation simple, partager et télécharger chaque carte facilement, une carte globale avec tous les détails et un export simple.

Maquette : `maquette.html` (construite par `construire.py` depuis `maquette.src.html`, avec la vraie archive 2025). Rien n'est changé sur le site avant le feu vert du PO.

## L'idée
Un récap n'est plus une story qu'on subit écran par écran : c'est **un paquet de cartes**, toutes visibles, qu'on garde et qu'on partage.

1. **À la fin des nominations**, un écran « Tes nominations sont envoyées » montre trois de ses cartes en éventail et mène au récap par « Voir mes cartes ». Le récap est disponible dès ce moment.
   **Toutes les cartes sont déjà retournées** (retours du PO, 18/12 : « pas besoin de retourner un par un »). Seule la nouvelle carte d'après la cérémonie, « Toi et les autres », arrive face cachée avec un point rouge, à retourner d'une touche.
2. **Une carte par thème**, au format 4:5 (1080 × 1350, lisible sur Instagram, WhatsApp et Discord). Chaque carte : le thème, le tampon rond de l'édition (II, comme sur l'affiche ; l'année pour 2025), un grand titre, l'œuvre vedette en grand, trois lignes, et en pied la figurine et le pseudo. Couleurs des awards : jaune, nuit, crème, ocre. Les affiches apportent la couleur.
3. **Le détail sans quitter la carte.** Au téléphone, « Détails » (ou une touche sur la carte) fait monter le détail par-dessus : toutes les réponses du thème, les 3 propositions par question, et après la cérémonie le rang, « Gagnant », « Nommé », combien d'autres l'ont proposé. À l'ordinateur, le détail est toujours affiché à droite.
4. **La carte de l'année** résume tout (note, mot, les 6 thèmes, les chiffres). Son détail est **le ticket** : le ticket de caisse de La Commande du Minax, qui liste chaque réponse ligne par ligne, avec les totaux. C'est la carte globale « avec toutes les détails ».
5. **La main** : sous la carte, toutes les cartes en petit (leur couleur, leur affiche phare, leur nom), qui défilent ; la carte en cours est levée. À l'ordinateur, la main est une grille à gauche. Elle remplace les pastilles de texte, refusées par le PO.
6. **Le titre** : partout, « The Jungles » comme sur l'affiche (lettres d'enseigne, tampon « II », année en pastille), jamais « 2e édition » en toutes lettres.
7. **Partager et télécharger, carte par carte** : sous la carte, Partager (rouge, la feuille de partage du téléphone avec l'image) et Télécharger.
8. **Tout exporter** (en haut) : toutes les cartes d'un coup, le ticket entier en image longue, ou tout en PDF (une page par carte, puis le ticket).

## Les trois récaps
| Récap | Cartes |
|---|---|
| Mon année, avant la cérémonie | L'année, Musique, Séries, Anime, Cinéma, Jeux, Culture, Top, Paris 2027, « La suite » (fermée jusqu'à la cérémonie), Carte de l'année |
| Mon année, après la cérémonie | Le même paquet, la carte « La suite » devient « Toi et les autres » (jumeau de goûts, reprises, rien qu'à toi, gagnants), face cachée la première fois ; badges Gagnant, 2e, Nommé sur les cartes |
| 2025, tout le monde | L'année (note, tous les mots), une carte par thème (éventail des propositions de la catégorie phare, puis les autres questions), Top 2025, Paris 2026, Carte de l'année avec le ticket de toutes les propositions (115) |

## Le secret
- Le récap ne montre que ses propres réponses et, après la cérémonie, les résultats publics. Jamais un vote.
- Les réponses secrètes (le mot, les paris, la prédiction) portent un cadenas. Sur les images exportées, elles sont **cachées par défaut** ; un interrupteur « Montrer mes réponses secrètes » dans « Tout exporter » les remet.

## Les écrans
| Écran | Téléphone (390 px) | Ordinateur |
|---|---|---|
| Fin des nominations | Titre The Jungles, « Tes nominations sont envoyées », éventail de 3 cartes, « Voir mes cartes » | Pareil, centré |
| Paquet | En-tête (retour, The Jungles, Tout exporter), carte au centre (on glisse), la main, Détails, Télécharger, Partager | La main en grille à gauche, carte au centre avec flèches (et flèches du clavier), détail à droite |
| Détail | Tiroir sur la carte | Panneau à droite |
| Tout exporter | Feuille en bas | Fenêtre au centre |

États : nouvelle carte cachée (Partager grisé), carte fermée avant la cérémonie, aucune réponse dans un thème (pas de carte), une seule proposition (pas d'éventail), pas d'affiche (couverture au titre en gros, la règle du 17/12).

## Où on le trouve
Les adresses ne changent pas : `/recap/<édition>` (mon année) et `/recap/bande/<édition>` (tout le monde). Les entrées : l'écran de fin des nominations, « Mes récaps » du profil, et celles de la page The Jungles que prépare le fil de l'accueil (une carte 2025, une carte 2026). Ce fil ne touche ni à l'accueil ni au menu.

## Garder ou retirer de la v2
- Gardé : les données (`chapitres.ts`, `bande.ts` deviennent des cartes), les couvertures au titre en gros, la musique (bouton « Écouter » sur la carte Musique, sans lecture automatique).
- Retiré : la story plein écran, les écrans « 01 Musique », le sommaire en grille.

## Découpage de la construction
Chaque chantier a ses fichiers ; deux chantiers ne touchent jamais le même fichier.

| # | Chantier | Rôle | Fichiers | Dépend de |
|---|---|---|---|---|
| A | Contrat des cartes : types `Carte`, `Ligne`, `Detail`, `Ticket` | architecte | `src/lib/types.ts` (ajout seul) | feu vert du PO |
| B | Système de cartes commun : la carte, le dos, le paquet (glisser, pastilles, flèches, clavier), le tiroir, le ticket, la feuille d'export, en données simulées | dev-front | `src/components/cartes/`, `src/styles/cartes.css` | A |
| C | Les cartes à partir des données : mon année (avant, après) et tout le monde (archive et éditions classées), réponses secrètes marquées | dev-back | `src/lib/cartes/` (remplace `chapitres.ts` et `bande.ts`) | A |
| D | Images et export : image d'une carte 1080 × 1350, ticket en image longue, toutes les cartes en .zip, PDF ; secrets cachés par défaut | dev-back | `src/server/cartes/`, `src/app/api/editions/[id]/cartes/` | A, C |
| E | Brancher les récaps : `/recap/<id>` et `/recap/bande/<id>` passent au paquet, écran de fin des nominations, retrait de la story | dev-front | `src/app/recap/`, `src/components/recap/`, `src/styles/recap.css`, l'écran de fin des nominations (à repérer, sans toucher à l'accueil) | B, C, D |
| F | Tests : secret (jamais un vote, secrets cachés à l'export), 390 px, partage, clavier, mouvements réduits | testeur | `tests/` | dès A, en parallèle |

B, C et F démarrent ensemble après A ; D suit C ; E assemble. Deux bibliothèques open source à ajouter par le chef (`package.json`) pour D : une pour le PDF, une pour le .zip (aucun service externe).
