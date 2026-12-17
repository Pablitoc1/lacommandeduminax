# Le logo qui tourne revient, plus léger

Qui : Claude (DA et interface). Tâche : T-da-logo-bande.

Fait :
- La page arrive avec la sonnette, sans image. Les têtes se chargent une fois la page finie, une par une.
- Une tête pèse 28 à 34 Ko au lieu de 63 à 79 Ko. Un tour complet de la bande : 270 Ko au lieu de 630 Ko, gardés ensuite par le navigateur.
- Mouvements réduits : une tête de face, immobile.

Le blocage Safari : sous WebKit Linux (les vérifications GitHub), la quatrième page ouverte à la suite ne finissait jamais de charger dès que le HTML du logo contenait une image ou un canevas. La raison exacte, dans WebKit, reste inconnue. Avec l'ancien logo : 17 à 22 blocages sur 25 essais. Avec celui-ci : 0 sur 100. Jamais reproduit sur Mac.

Fichiers : src/components/site/{LogoBande.tsx,bande.json,EnTete.tsx}, src/app/(compte)/layout.tsx, src/app/icon.png, src/styles/site.css, public/bande/, next.config.ts, tests/navigateur/accueil.spec.ts, docs/design/comptoir/figurines/logo.mjs.

À savoir :
- Ne pas remettre d'image ni de canevas du logo dans le HTML envoyé par le serveur.
- 30 vues par demi-tour et non 15 : à 15, les yeux se dédoublent pendant la rotation. Le poids a été gagné sur la taille et la compression.
