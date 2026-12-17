# 17/12 9h25 · Couleurs qui restaient après le récap et les awards

Bug signalé par le PO (Safari) : en sortant du récap, le profil restait sombre, textes illisibles.

Cause : Next garde les pages quittées dans le document, cachées par `style="display: none !important"`. Les règles `body:has(.recap)` et `body:has(.awards)` restaient donc vraies sur la page suivante (fond sombre du récap, couleurs jaunes des awards partout après une visite des awards).

Fait : `recap.css` n'utilise plus `body:has` (un fond `.r-page` autour de la story) ; `awards.css` ignore une page des awards cachée. Test navigateur ajouté dans `tests/navigateur/recap.spec.ts` (awards, récap, puis profil gris).

À savoir : même piège pour toute règle `body:has(...)`. Il en reste dans `jungles.css` et `site.css` (`body:has(.questionnaire)` cache le menu du bas) : signalé au chef pour le fil interface.
