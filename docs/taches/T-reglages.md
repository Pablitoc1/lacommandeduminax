---
responsable: claude (designer, dev-front, testeur)
statut: fini
dépend de: —
branche: claude/project-thread-5222op
pr: 54
---
# Regrouper les réglages du son et de l'apparence

Demande du PO (18/12) : « le paramétrage de l'audio et du mode sombre/clair au même endroit, simple d'accès et placé bien comme il faut tout le temps ».

Proposition et maquette : `docs/design/reglages/README.md`. Rien n'est construit avant le feu vert du PO. Ne touche ni au profil, ni à l'inscription, ni aux boutons, ni au partage (autres fils).

## Ce qui est fait (18/12, validé par le PO à 15 h 33)
- `src/components/site/Reglages.tsx` : `BoutonReglages` (bouton rond, icône curseurs, petit haut-parleur barré quand tout le son est coupé) et `FeuilleReglages` (Son puis Apparence), réutilisable ailleurs.
- `ChoixApparence` : trois vignettes dessinées (Automatique moitié clair moitié sombre, Clair, Sombre) au lieu de trois pastilles. Le profil l'utilise tel quel.
- Le bouton remplace le bouton Son et la lune : en haut du site (avec ou sans compte), dans Tierlist, La balance, La file et La course du rat (sous Pause pendant la course ; l'ouvrir met la course en pause, Échap ferme sans relancer).
- Feuille en bas au téléphone, panneau sous le bouton sur ordinateur ; un toucher à côté la ferme.
- Supprimés : `BoutonSon.tsx`, `BoutonApparence.tsx`.
- Tests : `son.spec.ts` (réglages du haut, signe muet, jeu plein écran, pause de la course), `apparence.spec.ts`.
- Captures : `/mnt/project-files/captures/reglages/`.
