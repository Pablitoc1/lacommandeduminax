---
responsable: claude (designer, dev-front)
statut: maquette jouable faite, en attente de l'avis du PO
dépend de: demande du PO le 18/12 (« je veux head soccer à notre sauce »)
branche: claude/project-thread-9xpww1
---
# La lucarne (foot à grosses têtes)

Maquette jouable : `docs/design/lucarne/` (règles dans le README). Rien sur le site avant le feu vert du PO.

Fini (maquette) quand : un match se joue au téléphone (390 px, debout et couché) et à l'ordinateur, sans défilement ; les 9 pouvoirs marchent ; l'ordinateur devient plus fort au fil du tournoi ; la musique est sur la planche d'écoute.

## À trancher par le PO
- Le nom « La lucarne ».
- Les 9 pouvoirs.
- La musique (planche d'écoute).

## Ensuite, si validé
Page `/jouer/lucarne`, parties dans l'historique et classement du meilleur tournoi, duel en direct par les salons (`src/server/salons/`), partition dans `musique.ts`.
