# 17/12 18h57 · Claude (dev-back, dev-front) · L'avatar devient la figurine

**Fait**
- Plus de photo de profil : chaque compte a une figurine, montrée avec le portrait standard de la tête (`public/bande/portraits/`) partout : en-tête, profil, admin, propositions et vote, nommés, cérémonie, récap et son image.
- Contrat : `MembreDTO.photo` remplacé par `MembreDTO.figurine` (id de `bande.json`, ou `base`). Règle unique `figurineDuCompte` (`src/lib/figurines.ts`) : attribuée par l'admin, sinon devinée d'après le pseudo, sinon `base`. Lecture serveur : `src/server/figurine.ts` (remplace `src/server/fichiers/photos.ts`).
- Admin > Comptes : l'admin du site choisit la figurine de chaque compte (`attribuerFigurine`). Le membre ne choisit plus la sienne, et ne peut plus envoyer de photo de profil (`changerPhoto` et `changerFigurine` retirés).
- Anciennes photos de profil : plus lues ; `photo_id` vidé quand l'admin attribue une figurine. Aucun fichier effacé, pas de migration.
- Figurine de base, neutre, « pas encore peinte » : `docs/design/comptoir/figurines/base.glsl` (reprend `modele.glsl` en gris), portrait fait par `portraits.mjs base`, image entière `docs/design/comptoir/images/base.webp`. Pas dans `bande.json` : ce n'est pas un membre.
- Personnalisation future préparée, pas construite : `docs/architecture/avatar-figurine.md`.

**Fichiers** : voir `docs/taches/T-avatar-figurine.md`.

**Pour reprendre** : un nouveau membre de la bande a son portrait par `node portraits.mjs <id>` ; l'admin lui attribue sa figurine dans Admin > Comptes si son pseudo ne la fait pas reconnaître. La Tierlist garde sa propre règle (`src/server/tierlist/service.ts`, même logique sans la base).
