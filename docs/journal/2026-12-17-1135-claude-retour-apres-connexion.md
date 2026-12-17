# Retour à la page demandée après la connexion (dev-front)

17/12/2026, 11 h 35 (heure de Paris). Suite de l'essai réel de la préproduction (`docs/qualite/2026-12-17-essai-preprod.md`).

## Fait
- Les liens « Se connecter », « Créer mon compte » et « Connexion » (en-tête, pages réservées, affiche des awards) portent `?suite=<page actuelle>` ; la connexion et l'inscription (mot de passe et passkey) ramènent à cette page. Entre connexion et inscription, la page suit.
- Seul un chemin de ce site est accepté (analyse par `URL`, refus de `//`, `/\`, tabulations, autres sites et pages de compte) : `src/components/comptes/suite.ts`, testé dans `tests/unitaires/suite-connexion.test.ts`.
- `/ceremonie` sans compte : l'en-tête revient. Piste des étapes de l'accueil alignée. Chaînes YouTube avec le sous-titre « Chaîne ».
- Tests navigateur ajoutés dans `tests/navigateur/compte.spec.ts`.

## Fichiers
`src/components/comptes/` (suite.ts, LienEntree.tsx, formulaires), `src/components/ui/Erreur.tsx`, `src/components/site/EnTete.tsx`, `src/components/accueil/Affiche.tsx`, `src/app/ceremonie/page.tsx`, `src/styles/accueil.css`, `src/server/catalogue/sources/youtube.ts`, tests.

## Pour reprendre
- Gel des fusions pendant la première mise en production (17/12, 11 h 22) : PR ouverte, à fusionner au feu vert du chef.
- En local, le test de poids dépasse déjà sur `main` (/profil 305 Ko, / 341 Ko) : mesures locales plus lourdes que sur GitHub ; seules les vérifications GitHub font foi.
