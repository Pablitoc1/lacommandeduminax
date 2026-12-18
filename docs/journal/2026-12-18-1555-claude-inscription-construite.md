# Créer un compte : construit (dev-front, testeur)

Fait : l'inscription en un seul écran validée par le PO. Figurine en entier sur le comptoir (images `public/bande/entiere/`, 480 × 640), tour sur elle-même (`public/bande/tours/`, 12 vues, chargé seulement quand on touche l'écran, attente de 450 ms au plus sinon simple saut), ticket du pseudo, bouton qui dit Face ID / Touch ID / Windows Hello / mon empreinte selon l'appareil (`nomDeLaCle`, « une passkey » si inconnu), mot de passe à la place, « Bienvenue » 1,2 s puis entrée.

Fichiers : `src/components/comptes/FormulaireInscription.tsx`, `SceneFigurine.tsx`, `passkey.ts`, `src/app/(compte)/inscription/page.tsx`, `src/styles/inscription.css`, `src/app/globals.css`, `next.config.ts` (empreinte des nouveaux dossiers d'images), tests.

À savoir : la mise en page large passe par `.ecran-compte:has(.inscription)` (le layout des comptes reste commun avec la connexion). Les libellés des tests ont changé : « Mot de passe à la place », lien « J'ai un compte ». Les images viennent de `docs/design/comptoir/images/` (réduites en Python) : après une figurine refaite, refaire `entiere/` et `tours/`.
