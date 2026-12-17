# Contrat front/back et simulation (B0)

*Claude (dev-back), 16/12/2026. Pour Codex : tout ce qu'il faut pour coder les écrans avant que la base soit branchée.*

## En bref
- Les types sont dans `src/lib/types.ts` : c'est le contrat. Les écrans n'importent rien d'autre du back que les fonctions ci-dessous.
- Toutes les fonctions marchent dès maintenant sur des **données simulées** (la bande de l'archive, les 37 questions, les succès de `mock.js`, les résultats 2025). Les noms et les types ne changeront pas quand la vraie base arrivera (B2 à B4).
- L'édition avance par **phases** (décision du PO du 16/12) : `preparation` → `propositions` → `nominations` → `vote` → `ceremonie` → `publiee`.

## Lectures (`src/server/lecture/`, à appeler dans un composant serveur, sous `<Suspense>`)
| Fonction | Renvoie | Qui |
|---|---|---|
| `moi()` | `MoiDTO \| null` (null = visiteur) | tous |
| `editionEnCours()` | `Resultat<EditionDTO \| null>` | connecté |
| `propositions(questionId)` | `Resultat<PropositionsDTO>` : succès et propositions des autres (avec leur nombre) | connecté |
| `historique()` | `Resultat<EditionResumeDTO[]>` | connecté |
| `comptes()` | `Resultat<CompteAdminDTO[]>` | organisation |
| `participation(editionId)` | `Resultat<ParticipationDTO>` (qui a fait combien, jamais le contenu) | organisation |
| `palmares(editionId)` | `Resultat<PalmaresDTO>` : tout ce que montre la cérémonie | admin en `ceremonie`, tous en `publiee` |

## Actions (`src/server/actions/`, actions serveur, renvoient toujours un `Resultat`)
| Action | Étape | Effet |
|---|---|---|
| `proposer(questionId, candidats)` | propositions | remplace mes propositions d'une catégorie (`[]` = tout retirer) |
| `voter(questionId, cles)` | vote | remplace mon vote : les nommés dans l'ordre du podium |
| `repondre(questionId, valeur \| null)` | celle de la question (`etape`) | réponse aux autres questions ; `null` = « Passer » |
| `changerPhase(editionId, phase)` | toutes | admin seul, une étape à la fois ; lancer la cérémonie = passer à `ceremonie` |
| `sInscrire`, `seConnecter`, `seDeconnecter` | – | comptes (mot de passe non vérifié dans la simulation) |
| `modifierProfil`, `changerMotDePasse`, `supprimerPasskey`, `utiliserReinitialisation` | – | profil et mot de passe oublié |
| `creerLienReinitialisation`, `desactiverCompte`, `reactiverCompte` | – | organisation |
| `changerRole` | – | admin seul : nommer un organisateur |

`proposer`, `voter` et `repondre` ne rafraîchissent pas la page (enregistrement automatique : l'écran garde son état et utilise la valeur renvoyée). Les autres rafraîchissent la page.

## Comptes (B2, branché sur la vraie base)
- **Inscription ouverte** : `sInscrire({ pseudo, motDePasse, piege })`. `piege` est un champ invisible du formulaire, laissé vide (contre les robots). L'identifiant de connexion est le pseudo en minuscules, sans accents.
- **Passkeys** : `POST /api/auth/passkey/<etape>` en JSON (détail dans `src/lib/types.ts`). Inscription : `inscription-options` { pseudo, piege } → `startRegistration({ optionsJSON: options })` → `inscription` { defiId, reponse }. Connexion : `connexion-options` → `startAuthentication({ optionsJSON: options })` → `connexion`. Ajout sur un compte connecté : `ajout-options` → `ajout` { defiId, reponse, nom }. Après `inscription` ou `connexion`, la session est ouverte : recharger la page.
- **Mot de passe oublié** : un organisateur crée un lien (`creerLienReinitialisation`) qui ressemble à `https://…/reinitialiser#<jeton>`. La page `/reinitialiser` (écran de Codex) lit le jeton après `#` et appelle `utiliserReinitialisation({ jeton, motDePasse })`.
- **Administrateur** : le PO s'inscrit, puis lance sur le serveur `npm run compte:admin -- <pseudo>` (image des migrations).
- **Simulation ou base** : en développement, la simulation sert par défaut ; `DONNEES=base` branche la vraie base (comptes réels). La préproduction et la production utilisent toujours la base.

## Éditions (B3)
- Les questions de chaque édition sont dans `db/editions/<année>-the-jungles.json` (format vérifié par `db/editions/format.ts`). La simulation lit les mêmes fichiers. Changer une question = une PR sur ce fichier.
- `npm run db:importer` reporte les fichiers dans la base ; il tourne tout seul après les migrations à chaque déploiement. Il se rejoue sans doublon. Une fois l'édition ouverte, il ne corrige plus que les titres et les aides.
- 2025 est importée comme archive publiée : ses résultats remplissent « l'an dernier » sous les questions de 2026 et l'historique.

## Phases et réponses (B4, branché sur la vraie base)
- `editionEnCours`, `propositions`, `participation`, `palmares`, `proposer`, `voter`, `repondre` et `changerPhase` lisent et écrivent dans PostgreSQL hors simulation, avec les mêmes types.
- Seul l'administrateur du site change d'étape, une à la fois. Au passage aux nominations, les nommés sont figés. Au passage à la cérémonie, les totaux sont calculés puis toutes les réponses secrètes de l'édition sont effacées : le palmarès ne montre que des totaux pour les questions secrètes (`membre: null` pour les mots secrets).
- `palmares` : administrateur seul pendant `ceremonie`, tout le monde une fois `publiee`. `participation` : organisation et administrateur.
- Si la clé des réponses du serveur change pendant une édition, les réponses et le changement d'étape sont refusés (`MAUVAISE_PHASE`) plutôt que de perdre des votes.

## Photos et vidéos (B7, simulation comprise)
- Envoi : `fetch("/api/fichiers", { method: "POST", body: fichier })`, le fichier brut en corps (pas de formulaire). Réponse : `Resultat<MediaRef>`. Erreurs : `FICHIER_REFUSE` (format, plus de 100 Mo), `TROP_DE_TENTATIVES` (60 envois par heure), `NON_CONNECTE`.
- Photos JPEG, PNG, WebP ou AVIF : réduites tout de suite (1600 px, vignette 480 px, WebP, sans position GPS), jamais refusées pour leur taille. Réduire avant l'envoi (1600 px) reste conseillé : l'envoi est plus rapide en 4G.
- Vidéos MP4 ou MOV : `pret: false` au retour, le serveur les réduit une à la fois (720p, 60 s, le reste est coupé). Relire l'édition pour savoir quand elles sont prêtes ; une vidéo dont la réduction échoue disparaît du moment.
- Moment : `repondre(questionId, { type: "moment", texte?, mediaId })` avec l'`id` reçu. Photo de profil : `changerPhoto(id | null)` (actions des comptes).
- Lecture : `media.url`, `media.vignette`, `photo.url`, `photo.urlVignette` : membres connectés seulement, jamais en accès libre. Les vidéos se lisent par morceaux (`<video src>` fonctionne tel quel).

## Image du palmarès (B8, simulation comprise)
- `GET /api/editions/<editionId>/palmares/image` : PNG 1080 × 1920, mêmes droits que `palmares(editionId)` (administrateur pendant la cérémonie, membres une fois publiée ; l'archive 2025 aussi). Erreurs : 401, 403, 404 sans corps.
- Contenu : le ou les gagnants de chaque catégorie, avec leurs points. Version neutre : couleurs, tailles et police sont regroupées en haut de `src/server/palmares/image.tsx`, à reprendre avec la DA.
- Partager : récupérer l'image avec `fetch`, puis `navigator.share({ files: [new File([blob], "the-jungles-2026.png", { type: "image/png" })] })` ; sinon un lien de téléchargement.
- Attention pour toute image générée avec `next/og` : un emoji ou un caractère absent de la police déclenche un téléchargement chez jsDelivr ou Google Fonts. Passer le texte par `texteSur` (`src/server/palmares/texte.ts`).

## Catalogue d'œuvres (B5, simulation comprise)
- `GET /api/catalogue/recherche?question=<id>&q=<texte>` → `Resultat<RechercheCatalogueDTO>` : œuvres trouvées chez Deezer, AniList, Steam, Open Library (TMDB plus tard) selon `question.source`, au moins 2 caractères. Membres connectés.
- Choisir un résultat : l'envoyer par sa `cle` (« deezer:album:302127 ») comme toute autre œuvre ; le serveur relit l'œuvre lui-même et l'enregistre.
- Images : `oeuvre.affiche.url` pointe toujours sur `/api/catalogue/image?u=…` (notre serveur). Les succès de l'édition reçoivent leur image au premier affichage.
- Attribution : afficher `sources` (nom avec lien vers `site`, et `mention` si elle existe) sous les résultats.
- Simulation : les œuvres simulées dont le titre contient le texte.

## Les catégories en trois temps
1. **propositions** : `EditionDTO.mesPropositions[questionId]`, aide avec `propositions(questionId)` (`succes`, `proposees` triées). Jusqu'à `maxChoix` propositions. Un candidat s'envoie par sa `cle` ; un texte libre par `{ cle: "libre:…", titre: "ce qu'on a tapé" }` ; un membre par `{ cle: "membre:<compteId>" }`.
2. **nominations** : `EditionDTO.nommes[questionId]` (les 8 plus proposés, ex æquo compris). Rien à faire pour les membres.
3. **vote** : `voter(questionId, cles)` parmi les nommés, `maxVote` places (3 = podium 3, 2, 1 points). Secret.

Les autres questions (`note`, `mot`, `choix`, `choix_multiple`, `membre`, `moment`, `oeuvre`) se remplissent avec `repondre`, à l'étape indiquée par `question.etape` (aujourd'hui : propositions).

## Outils de la simulation (`src/server/actions/simulation.ts`, développement seulement)
- `simulationChangerCompte(compteId | null)` : `c-nain` (admin), `c-gorille`, `c-randonneur`, `c-coureur`, `c-chat`, `c-parrain`, ou `null` (visiteur).
- `simulationAllerALaPhase(phase)` : n'importe quelle étape, même en arrière.
- `simulationReinitialiser()`.
- Au démarrage : variables `SIMULATION_PHASE` (défaut `propositions`) et `SIMULATION_COMPTE` (défaut `nain`).

Les autres membres ont déjà proposé, voté et répondu ; le PO part de zéro. Les affiches sont de faux visuels SVG générés sur place (rien chez un tiers). La simulation s'arrête net si `NOM_ENVIRONNEMENT=production`.

## Encore ouvert
Les règles de détail (catégories ou réponses personnelles, quand répondre aux questions simples, ex æquo, forme du vote) : `docs/decisions/a-trancher/2026-12-16-details-des-phases.md`. Les recommandations sont appliquées par défaut en attendant le PO ; le contrat les permet toutes.
