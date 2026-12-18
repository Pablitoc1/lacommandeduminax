---
responsable: claude (testeur)
statut: fini
dépend de: T-recap-cartes (chantiers B, C, D, E)
branche: claude/project-thread-g3j5mc
---
# Tests des récaps en cartes (chantier F)

Parcours : `docs/design/recap/v3/parcours.md`. Contrat : `docs/architecture/recap-cartes.md`.

## Actif dès maintenant
`tests/unitaires/cartes-regles.test.ts` (règles dans `tests/unitaires/cartes/regles.ts`, données inventées dans `tests/unitaires/cartes/donnees.ts`) :
- un seul affichage de l'édition : ni année, ni « édition », ni « The Jungles » dans le titre ou le nom d'une carte ;
- vocabulaire : pas de « paris », pas de « la bande », pas de « 2e édition » ;
- secret : une réponse marquée secrète l'est partout (carte, détail, résumé, ticket) ; mon mot et ma prédiction toujours sous cadenas ;
- avant la cérémonie : « La suite » fermée, aucun résultat ni autre membre ; après : « Toi et les autres » face cachée, seule ;
- structure : identifiants du contrat, 3 lignes au plus, carte de l'année en dernier.
Chaque règle est vérifiée sur un paquet abîmé exprès. Elles tournent sur les exemples du contrat, et **s'activent toutes seules** sur `paquetPerso` / `paquetTous` dès qu'ils sont exportés de `src/lib/cartes/` (chantier C).

## Tests navigateur (actifs depuis la fusion de E, PR 44)
`tests/navigateur/recap-cartes.spec.ts` : fin des nominations (3 cartes sans chevauchement d'en-tête, le bug du 18/12), paquet (pieds et en-têtes dans la carte, un en-tête par carte, secret à l'écran et entre comptes, clavier, mouvements réduits, Télécharger, Partager, Tout exporter avec secrets cachés par défaut, détail au téléphone), export (PNG 1080 × 1350, carte fermée refusée, ticket, secrets cachés sans `secrets=1`, .zip, PDF, accès).

Après la cérémonie : `tests/navigateur/edition/edition-complete.spec.ts`, étape 6 (« Toi et les autres » face cachée, seule ; Partager et Télécharger grisés ; Retourner ; reste retournée après rechargement ; toutes les cartes propres à 390 px avec les marques Gagnant et Nommé).

Repères convenus avec B : `data-carte`, `data-edition`, `data-pied`, `data-secret`, `data-cachee`, `data-fermee` ; nav « Les cartes » avec `aria-current` ; boutons « Partager », « Télécharger », « Tout exporter », « Détails » / « Le ticket » / « Retourner » (pas de « Détails » à l'ordinateur : le détail est toujours à droite) ; interrupteur « Montrer mes réponses secrètes ».

Les mesures de `cartes-aide.ts` ont été essayées sur la maquette : la version validée passe, la version d'avant (le bug montré par le PO) échoue (« l'en-tête sort de la carte »).
