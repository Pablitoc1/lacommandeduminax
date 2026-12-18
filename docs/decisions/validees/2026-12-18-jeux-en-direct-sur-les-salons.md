# Tout jeu à plusieurs en direct passe par les salons (18/12/2026)

Le PO, le 18/12 à 21 h 14, à propos de Dernier étage : « on est d'accord qu'on utilisera bien le système de salon encore une fois ? il faut le faire à chaque fois que c'est un jeu à plusieurs en direct ».

Décision : chaque nouveau jeu à plusieurs en temps réel réutilise le système de salons existant (`src/server/salons/` : codes, présence, flux SSE, lien d'invitation, jeu sans compte), comme La balance, La file et Le nain. On ne refait pas de mécanique de salon propre à un jeu.
