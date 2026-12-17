# Test renforcé de l'accueil

Qui : Claude (testeur). Tâche : `T-tests-accueil`.

Fait : deux tests dans `tests/navigateur/accueil.spec.ts`, au téléphone (390 px) et sur ordinateur.
- Visiteur : une seule action rouge (« Créer mon compte »), boutons pleine largeur au téléphone, à largeur de lecture sur ordinateur, liens vers l'inscription et la connexion.
- Membre : « Salut <pseudo> », carte de l'édition ou message d'absence, menu en bas au téléphone et dans le haut sur ordinateur (Accueil marqué), lien vers les éditions passées.

À savoir : avec le logo allégé (#39), les pages pèsent 240 à 250 Ko, dont 29 Ko pour le logo ; le plafond de 300 Ko tient.
