# Accueil

Captures et vidéo : `/mnt/project-files/captures/accueil/` (Projet Claude).

## Ce qu'on voit, de haut en bas
1. Membre : « Salut <pseudo> » (le titre de la page). Visiteur : rien, le nom du site est dans l'en-tête.
2. **L'affiche des awards**, en jaune, posée sur le comptoir avec son ombre :
   - une ligne : « 2e édition · Propositions ouvertes » (change avec l'étape) ;
   - le titre « The Jungles », l'année en contour ;
   - la scène : la bande (9 têtes des figurines) sur l'assiette, la cloche levée. À l'arrivée, la cloche se lève et les têtes sortent une par une ; ensuite la cloche flotte doucement. Mouvements réduits : tout est immobile ;
   - les trois temps : Proposer (tes candidats), Voter (parmi les nommés), Cérémonie (en direct). Fait : coche ; en cours : rond plein ; à venir : contour. Les nominations sont le passage entre Proposer et Voter ;
   - la date prévue de l'étape (réglée par l'admin), l'avancement pendant les propositions et le vote ;
   - une seule action rouge : Créer mon compte (visiteur, « Se connecter » en lien), Proposer mes candidats / Continuer, Voter, Voir les nommés, Voir le palmarès, Ouvrir le diaporama (admin, cérémonie). « Rejoindre la cérémonie » s'ajoute pour les membres quand le lien existe.
3. **Au comptoir** (membres) : un ticket par rubrique. Aujourd'hui l'édition en cours et les éditions passées ; un nouvel événement du site = un ticket de plus (`src/components/accueil/Rubriques.tsx`).

## Ordinateur
L'affiche passe en deux colonnes : le texte et l'action à gauche, la scène à droite. Page plus large (64rem) que les autres.

## Poids
Images : 9 têtes de 96 px (20 Ko), la cloche et l'assiette (14 Ko). Accueil : 335 Ko au total pour un plafond de 340 (exception, `docs/qualite/budgets.md`).
