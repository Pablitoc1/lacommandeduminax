---
responsable: claude (testeur)
statut: en cours (règles actives ; tests navigateur en attente des écrans)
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

## En attente (test.fixme dans `tests/navigateur/recap-cartes.spec.ts`)
| Groupe | Attend | Couvre |
|---|---|---|
| fin des nominations | E | « Tes nominations sont envoyées », 3 cartes sans chevauchement d'en-tête (le bug du 18/12), « Voir mes cartes » |
| paquet de cartes | B et E | pieds et en-têtes dans la carte (`cartes-aide.ts`), un en-tête par carte, secret à l'écran et entre comptes, clavier, mouvements réduits, Télécharger, Partager (feuille de partage ou téléchargement), Tout exporter (secrets cachés par défaut), détail au téléphone |
| export | D | PNG 1080 × 1350, carte fermée refusée, ticket long, secrets cachés sans `secrets=1`, .zip, PDF, accès |

Repères convenus avec B : `data-carte`, `data-edition`, `data-pied`, `data-secret`, `data-cachee` ; nav « Les cartes » avec `aria-current` ; boutons « Partager », « Télécharger », « Tout exporter », « Détails » / « Le ticket » / « Retourner » ; interrupteur « Montrer mes réponses secrètes ».

Les mesures de `cartes-aide.ts` ont été essayées sur la maquette : la version validée passe, la version d'avant (le bug montré par le PO) échoue (« l'en-tête sort de la carte »).

## À faire quand E fusionne
- Retirer les `test.fixme` et ajuster les tests au vrai écran.
- Remplacer les tests de l'ancienne story : `recap.spec.ts`, l'écran Merci dans `propositions.spec.ts` (« Voir mon année 2026 »), le récap de `navigation.spec.ts` et de `edition/edition-complete.spec.ts`.
- Brancher « Toi et les autres » face cachée sur la suite d'une édition complète.
