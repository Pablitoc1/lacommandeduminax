# 18/12, 2 h 35 · testeur · Tests des récaps en cartes (chantier F)

Fait : les règles de tout paquet de cartes en tests unitaires (secret des réponses perso, un seul affichage de l'édition, vocabulaire, avant et après la cérémonie, structure), vertes sur les exemples du contrat, prêtes à s'activer seules sur le vrai calcul. Les tests navigateur des écrans, de l'export et de l'écran de fin des nominations sont écrits en `test.fixme`, avec des repères convenus avec le chantier B. Mesures des cartes (pied, en-tête) essayées sur la maquette : elles attrapent le bug de l'éventail montré par le PO et passent sur la version corrigée.

Fichiers : `tests/unitaires/cartes-regles.test.ts`, `tests/unitaires/cartes/regles.ts`, `tests/unitaires/cartes/donnees.ts`, `tests/navigateur/recap-cartes.spec.ts`, `tests/navigateur/cartes-aide.ts`, `docs/taches/T-tests-recap-cartes.md`, `docs/qualite/tests-automatiques.md`.

Pour reprendre : `docs/taches/T-tests-recap-cartes.md`, section « À faire quand E fusionne ». Les tests de l'ancienne story (`recap.spec.ts`, écran Merci de `propositions.spec.ts`) casseront quand E fusionnera : c'est au testeur de les remplacer.
