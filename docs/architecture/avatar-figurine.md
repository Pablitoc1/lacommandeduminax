# L'avatar : une figurine, jamais une photo

Décision du PO du 17/12 (`docs/decisions/validees/2026-12-17-avatar-figurine.md`).

## Aujourd'hui
- Chaque compte a une figurine : celle de la bande que l'admin lui a attribuée (`compte.figurine`, id de `bande.json`), ou `base`, la figurine neutre des inscrits hors bande, encore à peindre. Sans attribution, la figurine est devinée d'après le pseudo (rôle ou prénom de `BANDE_PRENOMS`), sinon c'est `base`. Règle unique : `figurineDuCompte` dans `src/lib/figurines.ts`.
- Le contrat : `MembreDTO.figurine` (`src/lib/types.ts`). Les écrans ne reçoivent jamais d'adresse d'image pour une personne : ils la demandent à `portraitFigurine` / `imageFigurine`, toujours le même portrait standard (`public/bande/portraits/<id>-128|256|512.webp`, fait par `docs/design/comptoir/figurines/portraits.mjs`).
- Affichage : `Avatar` (rond, la tête peut dépasser par le haut) et `PortraitFigurine` (en grand, sur son disque), `src/components/ui/Avatar.tsx`. Le serveur lit les colonnes avec `colonnesFigurine` / `avecFigurine` (`src/server/figurine.ts`).
- Attribuer : seulement l'admin du site, dans Admin > Comptes (`attribuerFigurine`). Le membre ne choisit plus lui-même : sinon n'importe quel inscrit pourrait prendre la tête d'un membre de la bande.
- Anciennes photos de profil : `compte.photo_id` n'est plus lu ; il est vidé quand l'admin attribue une figurine. Les fichiers ne sont pas effacés.

## Plus tard : la personnalisation
Couleurs, accessoires ajoutés ou retirés. Le modèle de départ (`docs/design/comptoir/figurines/modele.glsl`, repris par `base.glsl`) a déjà ses réglages simples en tête de fichier : taille, carrure, cheveux, barbe, lunettes, couleurs de peau, cheveux, haut, bas, chaussures. Chemin prévu :
1. Une colonne `compte.apparence` (JSON) : la figurine de départ et les réglages changés (`{ couleurs: { haut: "#…" }, accessoires: ["casquette"] }`), validée par une liste fermée côté serveur.
2. Le serveur fabrique le portrait du compte une fois, à chaque changement (même méthode que `portraits.mjs`), et le range comme un fichier : `/api/comptes/<id>/portrait-<version>.webp`.
3. Seules `portraitFigurine` et `imageFigurine` changent : elles prennent l'avatar (figurine + version d'apparence) au lieu du seul id. Les écrans et `MembreDTO` restent tels quels, à un champ de version près.
