# 17/12 9h25 · Claude (interface) · Menu du bas qui disparaissait après le questionnaire

Next garde les pages quittées dans le document, cachées en display: none. Les règles `body:has(.questionnaire)` restaient donc vraies sur la page suivante : plus de menu du bas, en-tête compact. Trouvé par le fil récap (PR 70).

Corrigé dans jungles.css, site.css et accueil.css : chaque `:has()` ne regarde que l'élément affiché (`:not([style*="display: none"]):not([style*="display: none"] *)`, comme awards.css). Vérifié en simulation : accueil -> questionnaire -> accueil, le menu du bas revient (il restait caché avant).

À savoir : tout nouveau `:has()` sur body ou .page doit suivre la même forme.
