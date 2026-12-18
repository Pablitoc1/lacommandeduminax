---
responsable: claude (dev-back, dev-front, testeur)
statut: fini, en préproduction après fusion
dépend de: docs/design/nain-5-questions/README.md (maquette, « go le faire » du PO le 18/12)
branche: claude/project-thread-k65220
---
# Le nain et les 5 questions (quiz en duel, en direct)

Fichiers : `src/lib/nain.ts` (types, points, vainqueur), `src/server/salons/nain/` (moteur en mémoire, questions, présence, service), `src/app/api/nain/` (ouvrir, gestes, flux SSE), `src/app/api/presence/route.ts`, `src/components/nain/` (accueil, salon, partie, fin, le nain, répliques, sons), `src/app/(site)/jouer/nain/page.tsx`, `src/styles/nain.css` (classes `nn-`), `public/jeux/nain/` (figurine et planche du tour). Bandeau des défis : `src/components/site/Defis.tsx` et `src/styles/defis.css`, posé dans `EnTete.tsx` (membres connectés). Touchés : `/jouer/[code]/page.tsx` (un code de duel mène au salon du nain), `jouer/layout.tsx` (feuille de style), carte « nain » dans `src/components/jeux/cartes.ts` et `CarteJeu.tsx`, ambiance « nain » dans `src/components/son/ambiances.ts` et `SalonNain`. Tests : `tests/unitaires/back/nain.test.ts`, `tests/navigateur/nain.spec.ts`, `cartes-jeux.test.ts`, `son.test.ts`, `/jouer/nain` ajouté aux pages publiques (`tests/navigateur/aide.ts`).

Fini quand : un duel complet se joue entre deux appareils, par le lien (sans compte) ou par « Défier » (membres en ligne), sans défilement au téléphone (390 px, 360 px) ni sur ordinateur ; tests verts.

## Comment ça marche
- Même principe que La balance : salon en mémoire du serveur, codes partagés entre les jeux (`declarerCodes("nain")`), vues poussées par SSE, jeton d'appareil. Deux places.
- Points : 1 000 pour une bonne réponse immédiate, 500 à la dernière seconde, en ligne droite ; 0 si faux ou trop tard ; la dernière question compte double (réglable). Le serveur mesure le temps, pas le navigateur.
- La bonne réponse et le choix de l'autre restent cachés jusqu'à la révélation ; on voit seulement que l'autre a répondu. La question se ferme dès que les deux ont répondu, ou au bout du chrono. On n'attend pas quelqu'un qui a fermé la page ; quitter en pleine partie donne la fin.
- Présence : chaque page d'un membre connecté se signale toutes les 20 s (`/api/presence`), en mémoire, oubliée après une minute. Un défi s'affiche chez l'invité tant que l'hôte attend dans le salon, trois minutes au plus.

## Plus tard (PO)
Questions sur le groupe ; d'autres thèmes de questions ; classement entre membres.
