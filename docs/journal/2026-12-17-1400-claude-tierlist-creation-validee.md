# Tierlist : création validée et fusionnée

- **Fait** : création sur téléphone en un seul écran (plus de « Touche pour retirer », ajout en rubans, Publier collé en bas), modèle Jungle limité aux 9 membres (sans rubriques), Vierge ouvre sur les albums. Validé par le PO (« parfait »).
- **Fichiers** : `src/components/tierlist/Choix.tsx` (option `seulementMembres`), `Creer.tsx`, `src/styles/tierlist-creer.css`, `tests/navigateur/tierlist.spec.ts`, décision `2026-12-17-tierlist-creation-et-modifier.md`.
- **Fusion sans vérifications GitHub** (en pause : dépôt privé), à la demande du chef, après tous les tests en local sur une base neuve : lint, types, 196 tests unitaires, 57 tests navigateur (ordinateur), édition complète (5). Le projet « iphone » (WebKit) n'a pas tourné ici.
- **À savoir** : une base de test déjà remplie avec une autre clé de réponses fait échouer 2 tests de `reponses` ; sur une base neuve tout passe.
