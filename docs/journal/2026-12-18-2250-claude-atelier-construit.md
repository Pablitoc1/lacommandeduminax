# 18/12 22 h 50 · Claude · Atelier de la figurine construit

Fait (PR 67, branche `claude/project-thread-mrlobr`), après le choix du PO « je préfère le pas à pas » :
- Page `/profil/figurine` : 8 étapes, figurine dessinée en direct (`src/components/atelier/`), Au hasard, Défaire, Enregistrer à la dernière étape.
- Enregistrement : apparence (liste fermée, `src/lib/atelier.ts`) + portrait dessiné par le navigateur, vérifié et réduit par le serveur, table `figurine_perso` (migration 0019), `compte.figurine = perso.<compte>.<version>`, portraits servis par `/api/figurines/…`.
- Profil : bouton « Créer ma figurine » / « Modifier ma figurine » dans la vitrine ; figurine perso en 3D dans la vitrine et dans la rangée du choix.
- Portrait perso branché : avatars (sans changement), Tierlist (`personne`), course du rat, cartes à télécharger (`src/server/cartes/images.ts`).
- Tests : `tests/unitaires/atelier.test.ts`, `tests/unitaires/back/figurine-perso.test.ts`, `tests/navigateur/atelier.spec.ts`.

À savoir pour reprendre :
- Le moteur ne doit pas perdre son contexte WebGL au démontage (React remonte le composant en dev) : `liberer` supprime le programme seulement.
- Comptes simulés (`npm run dev` sans `DONNEES=base`) : ids `c-<pseudo>`, d'où la forme large de l'id perso.
- Cadrages : portrait = `portraits.mjs` (angle 0,28, zoom 4, carré 78 %) ; vitrine réglée à l'œil contre la figurine de base.
- Le vote des Jungles n'est pas touché (aucun fichier des Jungles modifié).
