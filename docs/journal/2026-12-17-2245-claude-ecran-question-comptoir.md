# 17/12 22 h 45 · Claude · écran de question « le comptoir »

Fait : l'écran de question des Jungles suit la maquette v5 validée par le PO (décision du jour).
- `Animateur.tsx` : une figurine par thème (ordre de la bande), image en pied `public/bande/animateur/<id>-l|s.webp`, bulle placée au-dessus de la tête (`--tete`, fraction du haut de la tête dans l'image), réactions aux choix, annonce du thème à l'arrivée.
- `Questionnaire.tsx` : avancement centré (piste + thème + segments), colonne « ta commande » (figurine, assiette, boutons). L'assiette est rendue par `ChoixCandidats` / `Podium` dans cette colonne par un portail (`assietteDans`), pour rester hors de la question qui glisse. Plus de carte plein écran d'entrée de thème.
- `vol.ts` : copie de l'image de la tuile qui vole vers la première place libre (coupé en mouvements réduits).
- `jungles.css` : nouvelle section « maquette le comptoir v5 » ; ancienne mise en page ordinateur (assiette à côté du titre) et resserrement 72rem retirés. Le CSS des Spectateurs reste pour la Tierlist.
- `next.config.ts` : le dossier `animateur` entre dans l'empreinte `?v=` des images de la bande.

À savoir : les questions sans assiette (note, mot, choix, moment) gardent la figurine et les boutons, sans assiette.
