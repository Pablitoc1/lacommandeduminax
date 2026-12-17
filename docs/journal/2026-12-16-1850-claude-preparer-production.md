# Préparer la première mise en production

Qui : Claude (mise-en-ligne). Demande du chef de projet, 16/12, 18 h 48.

Fait :
- `docs/livraison/2026-12-16-premiere-production.md` : dossier de livraison (lien de préproduction, ce qui change, 6 points à passer au vert avec leur état, risques, retour en arrière).
- `deploy/MISE-EN-PRODUCTION.md` : pas-à-pas pour le PO (répétition sans risque, jour J, en cas de problème, commande administrateur de la production, point M5 du rapport sécurité). `deploy/GUIDE-PO.md` y renvoie.
- `docs/taches/T-livraison-premiere-production.md` (en cours).
- Vérifié depuis le navigateur du Mac du PO : HTTPS de `lacommandeduminax.com` et `www` prêts (502 normal, site de production pas démarré), préproduction `/api/sante` ok.

À savoir pour reprendre :
- Les vérifications de `main` échouent depuis #30 (tests navigateur iPhone/WebKit : accueil et inscription) : la préproduction est restée sur #29 (`42062c7`). À corriger avant la prod (testeur, interface).
- La configuration du serveur ne s'installe qu'à la mise en production : juste après le premier lancement, la préproduction répond 502 jusqu'à la fusion suivante dans `main` (info du fil sécurité). Fusionner une PR tout de suite après.
- Copie du projet sur le Mac du PO : `~/Document/minax-installation` (scripts de déploiement identiques à `main`).
- Première sauvegarde de nuit le 17/12 à 3 h 30 : tester la restauration sur la préproduction ensuite (P3).
