# Nettoyage des écrans après les retours du PO

Qui : Claude (relais du front). Tâche : T-front-nettoyage-ecrans.

Fait :
- Awards : /jungles ouvre la liste des thèmes (icônes reprises de l'aperçu « The Jungles 2026 », avancement, coche quand fini). `?q=suite` reprend à la première question pas faite, `?q=<code>` ouvre une question, `?q=recap` mes réponses.
- Écran de question : piste des thèmes en icônes, un point par question du thème, plus de double barre d'avancement ; barre du bas collante (retour + Suivant/Passer/Terminer pleine largeur) ; « Enregistré » en message qui passe ; note en grille 5 x 2 ; recherche avec le « + » dans le champ.
- Haut du site : logo et compte ; menu en texte sur ordinateur, en icônes en bas au téléphone (retiré pendant les questions).
- Plus de `.plaque` ni d'étiquette : accueil, admin (feuille par compte), profil (lignes et feuilles), historique et palmarès (icônes de thème).
- Connexion, inscription, nouveau mot de passe : groupe `(compte)` sans le haut du site, comme l'écran du comptoir.
- Polices Geologica préchargées dans `src/app/layout.tsx`.

Fichiers : src/styles/site.css, src/app/layout.tsx, src/app/(compte)/*, src/app/(site)/*, src/components/{site,jungles,comptes,admin,palmares,ui}.

À savoir : les couvertures « ARTISTE / SON » vues en développement viennent de la simulation (src/server/simulation/affiches.ts), pas de la préproduction.
