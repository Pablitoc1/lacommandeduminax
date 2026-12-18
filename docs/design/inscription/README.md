# Créer un compte : proposition du 18/12

Maquette cliquable : `maquette.html` (ouvrir avec un petit serveur, les images sont à côté). Copie en ligne pour le PO : https://claude.ai/artifact/HLM6ruBZqZ3LEtrCrmshjL

**Validée par le PO le 18/12 (« c'est parfait ») et construite** : `src/components/comptes/FormulaireInscription.tsx`, `SceneFigurine.tsx`, `src/styles/inscription.css`.

## Le parcours : un seul écran
1. L'écran s'ouvre sur la figurine neutre, en entier, posée sur le comptoir, sous une lumière. En haut : le logo et « J'ai un compte » (bouton à contour).
2. On change de figurine avec les flèches, en la faisant glisser, ou en touchant une tête dans le rail en dessous. Elle saute et fait un tour sur elle-même (images `tour-*.webp`, 12 vues). La neutre saute seulement.
3. Le pseudo s'écrit en direct sur le ticket de commande posé devant elle ; le surnom de la figurine est en petit au-dessus.
4. Un seul bouton rouge, qui dit ce qui va se passer : « Créer avec Face ID » (iPhone), « Touch ID » (Mac), « Windows Hello » (PC), « mon empreinte » (Android). Sous lui, « Mot de passe à la place » (bouton à contour).
5. C'est fait : le titre devient « Bienvenue, pseudo », le ticket reçoit le tampon « Servi », la figurine refait un tour, un seul bouton rouge « Entrer ».

## Les états
| Cas | Ce qu'on voit |
|---|---|
| Pseudo vide ou d'un seul caractère | « 2 caractères au moins. » sous le formulaire, champ entouré en `--alerte`, le ticket se secoue |
| Pseudo déjà pris | « Ce pseudo est déjà pris. », même traitement, le pseudo est sélectionné |
| Face ID annulé | « Face ID annulé. Réessaie quand tu veux. » |
| Appareil sans passkey | le champ mot de passe est là d'emblée, bouton « Créer mon compte », pas de retour à Face ID |
| Mot de passe trop court | « Mot de passe : 8 caractères au moins. » |
| Envoi en cours | la tête de la figurine choisie sautille dans le bouton |
| Mouvements réduits | aucun saut, aucun tour, aucune secousse : la figurine change simplement |

## Ce qu'il faudra pour construire
- Aucune donnée nouvelle : pseudo, figurine (`choisirFigurine`), passkey ou mot de passe, comme aujourd'hui (`src/components/comptes/FormulaireInscription.tsx`).
- Le libellé du bouton dépend de l'appareil (lecture de `navigator.userAgent` / `userAgentData.platform`), « Créer avec une passkey » quand on ne sait pas.
- Images : les figurines en entier et leurs tours existent dans `docs/design/comptoir/images/` ; à servir depuis `public/bande/` en passant par `imageBande()` (cache `?v=`). Le rail réutilise les portraits.
- Poids : charger le tour d'une figurine seulement quand on la choisit.
- La connexion pourrait reprendre la même scène (figurine du dernier compte de l'appareil) : à voir après.
