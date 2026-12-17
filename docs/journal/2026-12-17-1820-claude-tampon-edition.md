# 17/12 18h20 · Claude (dev-front) · Tampon de l'édition sur le titre

**Fait** : le numéro de l'édition n'est plus en traits mais dans un tampon rond « II » sur le coin de JUNGLES (choix A du PO parmi 4 propositions). Rien pour la 1re édition. Vaut pour l'affiche, la liste des éditions et la page des gagnants (composant `NomEdition`).

**Fichiers** : `src/components/accueil/NomEdition.tsx`, `src/styles/accueil.css` (`.nom-edition-tampon`), `tests/navigateur/accueil.spec.ts` (tampon « II » dans l'affiche, aucun sur 2025), décision `2026-12-17-accueil-en-widgets.md`.

**À savoir** : chiffres romains jusqu'à X. Le tampon déborde à droite du mot : `.nom-edition-fin` réserve la place par une marge.
