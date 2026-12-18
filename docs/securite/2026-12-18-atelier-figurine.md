# Atelier de la figurine : points de sécurité (18/12)

Relu pendant la construction (PR 67), pas encore audité à part.

- **Image envoyée par le navigateur** : le portrait est dessiné par le téléphone, donc rien ne garantit son contenu. Le serveur n'accepte qu'un PNG carré de 512 px avec transparence, aux quatre coins vides (8 px), 1,5 Mo au plus, une seule image (`preparerPortrait`, `src/server/figurine-perso.ts`). Il le réencode en WebP (aucune donnée cachée ne passe). Reste possible : dessiner autre chose qu'une figurine au centre. Le risque est celui d'un avatar déplacé entre amis ; si ça arrive, prévoir pour l'admin un moyen de retirer une figurine perso (pas fait).
- **Apparence** : liste fermée, schéma strict (clé inconnue ou valeur hors liste refusée).
- **Accès** : enregistrer exige un compte connecté (action serveur, vérification d'origine de Next.js). Les portraits sont publics (`/api/figurines/…`), comme ceux de la bande : une figurine, jamais une photo. En-têtes `nosniff` et `Content-Security-Policy: default-src 'none'; sandbox`.
- **Taille en base** : une ligne par compte (clé primaire), environ 60 Ko pour les trois portraits ; le remplacement écrase l'ancienne.
