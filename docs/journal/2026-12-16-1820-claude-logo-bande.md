# Le logo qui tourne

Qui : Claude (DA, en relais de Codex). Tâche : T-da-logo-bande.

Fait : une tête en 3D tourne dans l'en-tête et passe par les neuf amis, 2,8 secondes par visage. Même logo sur les pages de connexion. L'icône de l'onglet change de visage au même rythme.

Fichiers : src/components/site/{LogoBande.tsx,bande.json,EnTete.tsx}, src/app/(compte)/layout.tsx, src/app/icon.png, src/components/ui/Icone.tsx, src/styles/site.css, public/bande/, tests/navigateur/accueil.spec.ts, docs/design/comptoir/.

À savoir :
- Les images sont calculées à l'avance (`logo.mjs`) : environ 70 Ko par personne, chargées l'une après l'autre. Elles sont demandées une fois la page finie, une à la fois, et gardées par le navigateur (version dans l'adresse, en-tête `Cache-Control` dans `next.config.ts`). Sans cela, WebKit sous Linux restait bloqué après plusieurs changements de page rapides.
- Safari ne met pas toujours à jour l'icône d'un onglet : elle peut y rester fixe. Le logo de la page tourne partout.
- Un navigateur ralentit les onglets en arrière-plan : l'icône s'arrête quand l'onglet n'est pas affiché.
- Vérifié en local : Chromium et WebKit, 390 px et ordinateur. Le test d'inscription demande une base de données, il a été laissé à GitHub.
