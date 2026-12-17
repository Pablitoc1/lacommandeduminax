# Architecture · Awards 2026 (« The Jungles », 2e édition)

- **Brief** : `docs/briefs/awards-2026.md` · **Cadrage** : `docs/cadrage/awards-2026.md` · **Recherche** : `docs/recherche/awards-2026.md` (PR 3)
- **Référence produit** : l'aperçu du PO « The Jungles 2026 » (artifact du 16/12 : `questions.json`, `lastyear.json`, parcours et cérémonie)
- **Rédigé par** : architecte · **Version 2**, le 2026-12-16, après les réponses du PO du 16/12 · **Statut** : proposition à arbitrer (sections 14 et 15)

> **Mise à jour du 16/12 (après la v2)** : le PO a décidé que l'édition avance par phases (propositions, nominations, vote, cérémonie lancée par lui seul), pas par un questionnaire unique (`docs/decisions/validees/2026-12-16-phases-de-l-edition.md`). Là où ce document parle de questionnaire unique, de phases `ouverte`/`close` ou de nommés tirés des réponses, c'est le contrat `src/lib/types.ts` et `docs/architecture/contrat-et-simulation.md` qui font foi. Le chiffrement des votes secrets (section 4) s'applique au vote parmi les nommés ; les propositions sont visibles.

---

## 0. En bref

- **Le site suit l'aperçu du PO** : chacun répond à un questionnaire de 37 questions rangées en 10 thèmes (classements « top 3 », notes, mots, choix, un membre, un moment en photo ou vidéo). Les 5 œuvres les plus choisies deviennent les nommés et le podium est révélé à la cérémonie, avec les points.
- **Réponses modifiables jusqu'à la clôture, et secrètes quand il le faut** : les réponses secrètes sont chiffrées avec une clé qui n'est pas dans la base. À la clôture, elles sont effacées et seuls les totaux restent.
- **Pas de groupes visibles en V1** : tout compte rejoint automatiquement une communauté unique. La brique « groupes » reste dans la base pour plus tard. Inscription ouverte à tous.
- **Une nouvelle décision pour le PO** : la recherche d'œuvres avec affiches et extraits musicaux (comme dans l'aperçu) demande des sources de données externes (Deezer, TMDB, AniList, Steam, Open Library). Recommandation : oui, toujours via notre serveur, avec une copie chez nous et le texte libre en secours.
- **La cérémonie est plus simple** : l'organisateur lance le diaporama et partage son écran sur Discord. Pas de synchronisation des téléphones en V1.
- **Le VPS-1 suffit toujours**, y compris pour réduire les vidéos.

---

## 1. Ce qui change avec les réponses du PO (16/12)

| Décision du PO | Effet sur l'architecture |
|---|---|
| Pas de groupes pour cette édition, système gardé pour plus tard | Une communauté unique créée d'office ; chaque compte en devient membre à l'inscription. Tables `groupe` et `membre` gardées ; `invitation` gardée mais pas construite |
| Inscription ouverte à tous | Page `/inscription` publique, protections contre les abus (section 6) |
| Des parties du site sans connexion (jeux simples) | Zone publique séparée dans les routes (section 7) |
| Édition « The Jungles », 2e édition ; historique, y compris les éditions faites hors du site | `edition` a un numéro et une origine (`site` ou `archive`). La 1re édition (2025) est importée depuis `lastyear.json` |
| Vote modifiable jusqu'à la clôture | Réponses secrètes chiffrées et retrouvables par leur auteur, effacées à la clôture (section 4) |
| Nombre de votes affiché sur le récap | Les points et totaux sont gardés et affichés après la clôture |
| 5 nommés ; voir ce que les autres ont choisi pour faciliter | Les 5 premiers d'un classement forment les nommés. Pendant les réponses, liste « déjà choisis par d'autres », sans chiffres |
| Égalités : oui (ex æquo) | Départage par nombre de 1res places, puis ex æquo |
| Cérémonie à distance sur Discord | Mode présentation sur l'écran de l'organisateur, partagé sur Discord |
| Image à télécharger | Image du palmarès générée par notre serveur |
| Photo trop grosse : la réduire, pas la refuser | Photos réduites sur le téléphone puis par le serveur, jamais refusées pour leur taille (dans la limite de 100 Mo par envoi) |
| Ajouts superficiels plus tard ; pas d'emojis | Pas de réactions en direct en V1. Aucune dépendance aux emojis dans l'image du palmarès |
| L'aperçu « se rapproche de ce que j'imagine » | Le questionnaire de l'aperçu remplace la phase « propositions puis vote » du cadrage (aligné avec la recherche, à confirmer : question 1) |

---

## 2. Vue d'ensemble

```mermaid
flowchart LR
  T["Téléphones et ordinateurs"] -- HTTPS --> C["Caddy"]
  C --> A["Application Next.js<br/>(un seul processus)"]
  A --> P[("PostgreSQL")]
  A --> F[["Fichiers<br/>photos, vidéos, affiches"]]
  A -.->|"recherche d'œuvres (par notre serveur seulement)"| X["Sources du catalogue<br/>Deezer, TMDB, AniList,<br/>Steam, Open Library"]
```

| Brique | Choix |
|---|---|
| Application | Next.js 16.5 (dernier correctif 16.5.x, dont la mise à jour de sécurité du 15/12/2026), TypeScript, Tailwind CSS 4, `output: "standalone"` |
| Moteur | Node.js 26 (LTS active jusqu'en octobre 2027) |
| Base | PostgreSQL 18 (mûre, maintenue jusqu'en 2030), Drizzle ORM + pilote `postgres`, migrations `drizzle-kit` |
| Comptes | Notre code sur `@node-rs/argon2` (mots de passe) et `@simplewebauthn` (passkeys) (section 6) |
| Chiffrement des réponses secrètes | `node:crypto` (inclus dans Node : HMAC-SHA256 et AES-256-GCM), aucune bibliothèque en plus |
| Images | `sharp` |
| Vidéos | `ffmpeg` (logiciel libre, installé dans l'image Docker) |
| Image du palmarès | `ImageResponse` de `next/og` (inclus dans Next.js), polices embarquées |
| Validation | `zod` |

Un seul processus et une seule base suffisent largement pour quelques dizaines d'amis.

---

## 3. Modèle de données

### 3.1 Principes
- **Brique commune** (`compte`, `groupe`, `membre`, `session`, `passkey`, `reinitialisation`, `fichier`) : ne sait rien des Awards.
- **Catalogue commun** (`oeuvre`) : les films, séries, sons, jeux… choisis sur le site. Il resservira pour le partage d'œuvres et les tier lists.
- **Awards** : `edition` → `theme` → `question` → réponses, puis `resultat`.
- `uuid` aléatoires partout. Aucune heure sur les réponses.
- Jetons (session, réinitialisation) stockés sous forme d'empreinte SHA-256.

### 3.2 Schéma

```mermaid
erDiagram
  compte ||--o{ membre : ""
  groupe ||--o{ membre : ""
  compte ||--o{ session : ""
  compte ||--o{ passkey : ""
  compte ||--o{ reinitialisation : ""
  groupe ||--o{ edition : ""
  edition ||--o{ theme : ""
  theme ||--o{ question : ""
  question ||--o{ suggestion : ""
  oeuvre ||--o{ suggestion : ""
  question ||--o{ reponse_signee : ""
  compte ||--o{ reponse_signee : ""
  question ||--o{ reponse_secrete : ""
  edition ||--o{ participation : ""
  compte ||--o{ participation : ""
  question ||--o{ resultat : ""
  oeuvre |o--o{ resultat : ""
  oeuvre |o--o| fichier : "affiche"

  compte {
    uuid id PK
    text identifiant UK "minuscules, pour se connecter"
    text nom_affiche "prénom ou pseudo"
    text mot_de_passe_hash "argon2id, vide si passkey seule"
    uuid photo_id FK
    bool admin_site
    timestamptz desactive_le
  }
  groupe {
    uuid id PK
    text nom
    bool communaute "true = la communauté unique de la V1"
  }
  membre {
    uuid groupe_id PK
    uuid compte_id PK
    text role "proprietaire, organisateur, membre"
  }
  edition {
    uuid id PK
    uuid groupe_id FK
    text nom "The Jungles"
    int numero "2"
    int annee "2026"
    text origine "site ou archive"
    text phase "preparation, ouverte, close, publiee"
    text empreinte_cle "détecte un changement de clé"
  }
  theme {
    uuid id PK
    uuid edition_id FK
    text nom "Musique"
    int ordre
  }
  question {
    uuid id PK
    uuid theme_id FK
    text code "stable d'une édition à l'autre, ex. m-artiste"
    text titre
    text aide "affichée en infobulle"
    text type "note, mot, classement, choix, choix_multiple, membre, moment"
    text source "pour classement : artiste, son, album, serie, anime, film, jeu, livre, personnage, ecran, tout, libre"
    int max_choix "1 à 3"
    jsonb options "pour choix et choix_multiple"
    bool secrete
    int ordre
  }
  oeuvre {
    uuid id PK
    text type "artiste, son, album, film, serie, anime, jeu, livre, personnage, lien, libre"
    text titre
    text sous_titre "artiste, auteur, œuvre d'origine"
    text annee
    text source "deezer, tmdb, anilist, steam, openlibrary, libre"
    text source_id "UK avec source"
    uuid affiche_id FK "copie chez nous"
    text url "lien externe éventuel"
    bool a_un_extrait
  }
  suggestion {
    uuid question_id PK
    uuid oeuvre_id PK
    int ordre
  }
  reponse_signee {
    uuid question_id PK
    uuid compte_id PK
    jsonb valeur
  }
  reponse_secrete {
    text cle PK "HMAC(compte, question)"
    uuid question_id FK
    bytea valeur_chiffree "AES-256-GCM"
  }
  participation {
    uuid edition_id PK
    uuid compte_id PK
    int nb_reponses
  }
  resultat {
    uuid question_id PK
    int rang PK
    uuid oeuvre_id FK
    text libelle "option, membre ou texte"
    int points
    int premiers
    int nb
  }
```

Tables techniques en plus : `defi_passkey` (défi d'une connexion par passkey, 5 minutes) et `tache_video` (file d'attente des vidéos à réduire).

### 3.3 Correspondance avec l'aperçu

| Aperçu (`questions.json`) | Modèle | Réponse (`valeur`) |
|---|---|---|
| `steps[].theme`, `themes[]` | `theme` | – |
| `id` (`m-artiste`…) | `question.code` | – |
| `t`, `hint` | `question.titre`, `question.aide` (infobulle) | – |
| `scale` | `note` | `{ note: 1..10 }` |
| `word` | `mot` | `{ texte }` (140 caractères) |
| `top3` + `src` + `max` | `classement` + `source` + `max_choix` | `{ oeuvres: [id1, id2, id3] }` dans l'ordre du podium |
| `choice` + `options` | `choix` | `{ option }` |
| `multi` + `options` | `choix_multiple` | `{ options: [...] }` |
| `member` | `membre` | `{ compteId, texte? }` |
| `moment` | `moment` | `{ texte?, fichierId? }` (800 caractères, une photo ou une vidéo) |
| `members` | les comptes qui participent à l'édition | – |
| `lastyear.json` | édition n°1 (2025) d'origine `archive`, ses `resultat` en texte | – |
| `_predictions` | résultats de la question `pred` de l'édition précédente | – |
| Coulisses, cérémonie | `resultat`, calculé à la clôture | – |

**Calcul d'un classement** (comme l'aperçu) : 3 points pour une 1re place, 2 pour une 2e, 1 pour une 3e. Départage par le nombre de 1res places, puis ex æquo. Les 5 premiers sont les nommés ; le podium est révélé du 3e au 1er.

**« L'an dernier »** : la question de même `code` dans l'édition précédente du groupe.

### 3.4 Préparer une édition
En V1, pas d'écran pour écrire les questions. L'édition est décrite dans un fichier du dépôt, vérifié par `zod` et importé par une commande :
- `db/editions/2025-the-jungles.json` : la 1re édition, d'origine `archive` (reprise de `lastyear.json`) ;
- `db/editions/2026-the-jungles.json` : thèmes, questions et suggestions (reprise de `questions.json` et des listes « Les plus gros succès »).

L'import est rejouable sans doublon (on se repère au `code`). Modifier une question avant l'ouverture = une pull request. Un écran d'édition pourra venir plus tard.

---

## 4. Réponses modifiables et secrètes

### 4.1 Deux sortes de questions
- **Signées** (`secrete = false`) : on sait qui a répondu, et c'est le but (la note de son année, son mot, son moment, sa prédiction). Stockées dans `reponse_signee`, avec le compte.
- **Secrètes** (`secrete = true`) : personne ne doit savoir qui a choisi quoi (classements, choix, « qui va le plus surprendre »). Stockées dans `reponse_secrete`.

Proposition par défaut (question 2, alignée avec la recherche) : `classement`, `choix`, `choix_multiple`, `membre` secrètes ; `note`, `mot`, `moment` signées.

### 4.2 Comment une réponse secrète reste secrète tout en restant modifiable
Le serveur a une clé secrète, `CLE_REPONSES`, saisie par le PO comme les autres secrets. Elle n'est **jamais dans la base ni dans les sauvegardes**.
1. **Retrouver sa propre réponse** : la ligne est rangée sous `cle = HMAC(clé de l'édition, compte + question)`. Avec la clé, le serveur retrouve la ligne de la personne connectée pour l'afficher ou la modifier. Sans la clé, ce code ne dit rien sur la personne.
2. **Le contenu est chiffré** (AES-256-GCM). Même quelqu'un qui devinerait à qui appartient une ligne (par l'ordre d'enregistrement, par exemple) ne lit qu'un contenu illisible.
3. **Pas d'heure**, ni sur les réponses secrètes ni sur les réponses signées.
4. **À la clôture** (une seule opération en base) : le serveur déchiffre, calcule `resultat` (points, 1res places, totaux), puis **efface toutes les réponses secrètes** de l'édition. Il ne reste que les totaux, que l'on veut afficher.
5. **Rien d'autre ne lit les réponses secrètes** : il n'existe aucun écran ni aucune fonction qui les montre, sauf « ma réponse » pour la personne connectée et le calcul de la clôture. Pendant les réponses, l'organisateur voit qui participe et combien de questions chacun a remplies, jamais le contenu.
6. **Journaux** : le contenu des réponses n'est jamais écrit dans un journal (ni par l'application, ni par Caddy, ni par PostgreSQL).
7. **Sécurité de la clé** : la clé de chaque édition est dérivée de `CLE_REPONSES`. Une empreinte de contrôle, gardée dans `edition`, détecte un changement de clé pendant les réponses ; le site bloque alors les réponses au lieu de créer des doublons.

### 4.3 Ce que ça coûte en confidentialité, par rapport au vote définitif
| | Vote définitif (version 1 de ce document) | Réponses modifiables (maintenant) |
|---|---|---|
| Copie volée de la base ou d'une sauvegarde | ne révèle rien | ne révèle rien (contenu chiffré, clé ailleurs) |
| Quelqu'un qui a la base **et** la clé du serveur, pendant les réponses | ne peut rien retrouver | **pourrait retrouver les réponses secrètes**. En pratique, seul le PO a cet accès |
| Après la clôture | rien à retrouver | rien à retrouver : réponses individuelles effacées |

**En une phrase** : le seul recul concerne la personne qui administre le serveur, et seulement pendant que les réponses sont ouvertes. C'est un recul faible, car cette personne pourrait de toute façon modifier le code du site pour espionner.

Deux autres points à connaître, acceptés par le PO ou à confirmer :
- **Points affichés** : dans un petit groupe, les chiffres aident parfois à deviner qui a voté quoi.
- **« Déjà choisis par d'autres »** : voir un choix apparaître juste après qu'un ami a répondu peut le trahir. Parade proposée (question 8) : liste sans chiffres, dans l'ordre alphabétique, mise à jour une fois par heure.

### 4.4 Règles d'enregistrement
- Enregistrement automatique à chaque changement, comme dans l'aperçu (`repondre(question, valeur)` ; `null` efface la réponse, ce qui correspond à « Passer »).
- Possible seulement si l'édition est `ouverte` et le compte actif.
- `participation` compte les réponses de chacun, pour la progression et pour l'organisateur.
- Vérifications : œuvre existante et du bon type, nombre de choix ≤ `max_choix`, option présente dans la liste, membre participant. Pas de vote pour soi-même sur une question `membre`.

---

## 5. Catalogue des œuvres (recherche, affiches, extraits)

L'aperçu propose une recherche avec affiches et extraits de 30 secondes, une liste « Les plus gros succès » par question et la possibilité d'ajouter un titre libre ou un lien. Les affiches et les extraits viennent forcément de bases de données externes : **chaque source est une nouvelle dépendance externe, à valider par le PO** (question 3).

### 5.1 Sources recommandées
| Sert à | Source | Compte nécessaire | Remarque |
|---|---|---|---|
| Artistes, sons, albums, extraits de 30 s | **Deezer** (API publique) | non | quota de requêtes, pas d'offre payante |
| Films et séries | **TMDB** | oui : compte gratuit et clé, **créés par le PO** | gratuit pour un usage non commercial, mention « TMDB » obligatoire sur le site |
| Anime, manga, personnages d'anime | **AniList** | non | 30 à 90 requêtes par minute |
| Jeux vidéo | **Steam** (recherche du magasin) | non | pas officiellement documentée, peut changer |
| Livres | **Open Library** | non | base ouverte |
| Personnages hors anime, brainrot, découvertes, liens | **texte libre** | – | aucune source |

### 5.2 Règles qui limitent la dépendance
- **Seul notre serveur contacte ces sources.** Le téléphone ne parle qu'à notre site : les vignettes et les extraits passent par nous (`/api/catalogue/...`). Les amis ne sont donc pas pistés par ces services.
- **Copie chez nous** : dès qu'une œuvre est choisie ou suggérée, elle est enregistrée dans `oeuvre` et son affiche est copiée sur notre disque. Si une source disparaît, tout ce qui a déjà été choisi reste affiché.
- **Cache** : une recherche identique n'est refaite qu'au bout de 24 h ; les extraits écoutés sont gardés sur le disque.
- **Secours** : si une source ne répond pas, la recherche propose toujours « Ajouter "…" » en texte libre. Le site ne casse jamais à cause d'une source.
- **Remplaçable** : un connecteur par source (`src/server/catalogue/<source>.ts`), tous avec la même interface. Changer de source ne touche pas le reste.
- **Liens** : pour un lien YouTube, le serveur récupère seulement la miniature (même règle). Pas d'aperçu pour les autres sites.
- **Alternative sans aucune dépendance** : texte libre et listes de suggestions écrites à la main, sans affiches automatiques ni extraits. Beaucoup moins fun.

### 5.3 Pendant les réponses
- **Les plus gros succès** : `suggestion`, préparées dans le fichier de l'édition.
- **Déjà choisis par d'autres** : les œuvres choisies par au moins une autre personne dans cette question, sans chiffres ni noms (section 4.3).

---

## 6. Comptes et inscription ouverte

- **S'inscrire** (`/inscription`, ouverte à tous) : prénom ou pseudo, puis passkey (Face ID / Touch ID) ou mot de passe, photo en option. Le compte rejoint la communauté.
- **Se connecter** : passkey ou identifiant et mot de passe. Session de 30 jours prolongée à chaque visite, dans un cookie `httpOnly`, `Secure`, `SameSite=Lax` ; seule l'empreinte du jeton est en base.
- **Pourquoi pas Better Auth** : sa version actuelle (1.7) exige une adresse e-mail pour chaque compte et réinitialise par e-mail, ce que le projet exclut. On utilise directement les briques solides qu'il utilise lui-même : argon2id pour les mots de passe, SimpleWebAuthn pour les passkeys, et des sessions selon « The Copenhagen Book ». Cela représente environ 300 lignes de code. **Relecture `securite` obligatoire.**
- **Passkeys liées à l'adresse du site** (`lacommandeduminax.com`) : changer d'adresse plus tard obligerait chacun à recréer sa passkey. Le mot de passe, lui, continue de marcher.
- **Mot de passe oublié** : un organisateur génère un lien à usage unique (24 h). Le lien ferme toutes les sessions du compte, et le membre voit ensuite qui l'a réinitialisé.
- **Contre les abus de l'inscription ouverte** :
  - 5 inscriptions par heure au maximum depuis une même adresse IP (compteur en mémoire, sans rien stocker) ;
  - un champ invisible piège les robots ;
  - 5 échecs de connexion → attente croissante ;
  - l'organisateur voit la liste des comptes et peut **désactiver** un compte (faux compte, doublon) : ses réponses sont alors effacées, y compris les secrètes (le serveur sait retrouver les siennes).
- **Limite à connaître** : sans e-mail ni téléphone, rien n'empêche une personne de créer deux comptes. La seule parade est l'œil de l'organisateur sur la liste des participants.

---

## 7. Règles d'accès

| Qui | Peut voir | Peut faire |
|---|---|---|
| Visiteur non connecté | accueil, futurs jeux simples (zone publique) | s'inscrire, se connecter, utiliser un lien de réinitialisation |
| Compte connecté | l'édition en cours (questions, ses propres réponses, « déjà choisis par d'autres »), la liste des participants ; le palmarès et l'historique une fois publiés | répondre et modifier tant que l'édition est ouverte ; gérer son profil, sa photo, ses passkeys |
| Organisateur | en plus : participation (qui, combien de réponses), liste des comptes ; les résultats dès la clôture | ouvrir, clore, publier ; lancer le mode présentation ; désactiver un compte ; générer un lien de réinitialisation |
| Administrateur du site (le PO) | comme un organisateur | nommer les organisateurs |
| **Personne** | le contenu d'une réponse secrète d'un autre ; un résultat avant la clôture (sauf l'organisateur après clôture) | – |

**Phases** : `preparation` (édition invisible des membres) → `ouverte` (réponses) → `close` (réponses figées et effacées si secrètes, résultats calculés, cérémonie possible) → `publiee` (palmarès et historique visibles de tous les comptes, image téléchargeable). On avance seulement, avec confirmation.

**Où c'est vérifié** :
- toujours côté serveur, dans `src/server/acces.ts` : `exigerSession()`, `exigerMembre(groupeId)`, `exigerOrganisateur(groupeId)`, `exigerAdminSite()`, `exigerPhase(editionId, phases)` ; chaque lecture et chaque action commence par là ;
- les écrans n'accèdent jamais à la base : ils passent par `src/server/` (`server-only`) ;
- toutes les données reçues passent par `zod` ;
- en V1, `exigerMembre` porte sur la communauté. Le jour où les groupes arrivent, le même code vérifie le bon groupe ;
- **zone publique** : les pages publiques sont rangées à part (`src/app/(public)/`) et n'appellent aucune fonction qui lit des données de membres ;
- pas de sécurité ligne par ligne de PostgreSQL (RLS) en V1 : les tests d'accès automatiques (tâche Q2) couvrent ce risque, et la RLS compliquerait tout le code. L'application utilise un rôle de base sans droit de modifier la structure (`minax_app`) ; les migrations utilisent un autre rôle (`minax_migrations`).

---

## 8. Cérémonie et palmarès

- **Mode présentation** (comme l'aperçu) : réservé à l'organisateur, plein écran, avancer et reculer au clavier ou au clic. Ordre : titre, chaque thème, chaque question (moyenne et barres pour une note, nuage de mots, citations signées, mur de moments, barres pour les choix), et pour un classement les 5 nommés puis le podium révélé du 3e au 1er avec les points, confettis et extrait du gagnant. « L'an dernier » sous chaque question, et les prédictions de l'an dernier (« Qui avait vu juste ? »).
- **Discord** : l'organisateur partage cet écran. Le son de l'extrait passe par le partage d'écran. **Pas de synchronisation des téléphones en V1** : le partage Discord suffit, et cela retire tout le temps réel (question 4). Si on la veut plus tard, le plan est prêt : flux Server-Sent Events servi par notre application.
- Le diaporama est calculé à partir de `resultat` : rien n'est révélé aux membres avant la publication.
- **Palmarès** (`publiee`) : page récapitulative avec les points, et l'historique des éditions (2025 importée, 2026, puis les suivantes).
- **Image à télécharger** : `GET /api/editions/[id]/palmares/image`, format vertical 1080 × 1920, polices embarquées, sans emojis. Sur téléphone, « Partager » ouvre le partage natif (Discord, WhatsApp).

---

## 9. Photos et vidéos

- **Photos** (profil, moments) : réduites sur le téléphone avant l'envoi (comme l'aperçu, 1600 px), puis par le serveur avec `sharp` : rotation, **suppression des données cachées (dont la position GPS)**, conversion en WebP, deux tailles (grande et vignette). **Jamais refusées pour leur taille**, dans la limite de 100 Mo par envoi. Formats : JPEG, PNG, WebP, AVIF (l'iPhone convertit ses HEIC en JPEG à l'envoi).
- **Vidéos** (moments) : MP4 ou MOV, 100 Mo maximum à l'envoi. Une file d'attente les réduit avec `ffmpeg`, **une à la fois** : 720p, format lisible partout (H.264), 60 secondes maximum, sans métadonnées. En attendant, l'écran affiche « vidéo en préparation » (question 5).
- **Affiches du catalogue** : copiées et réduites de la même façon.
- **Stockage** : disque du serveur (`DOSSIER_FICHIERS`), inclus dans les sauvegardes de nuit, séparé entre préproduction et production. Originaux non gardés.
- **Accès** : `GET /api/fichiers/[id]` vérifie que la personne est connectée et membre ; affiches du catalogue : connectés seulement. Jamais en accès libre.

---

## 10. Contrat entre le front et le back

- **Lectures** : fonctions de `src/server/lecture/*.ts`, appelées par les pages.
- **Actions** : actions serveur de `src/server/actions/*.ts`, qui renvoient toujours un `Resultat<T>`.
- **Routes HTTP** (`src/app/api/`) seulement pour : recherche du catalogue (frappe au clavier), vignettes, extraits, envoi et lecture de fichiers, image du palmarès, passkeys, `/api/sante`.
- **Contrat d'abord** : la tâche B0 publie `src/lib/types.ts` et toutes ces fonctions avec des données simulées (reprises de `mock.js` de l'aperçu). dev-front code dès le premier jour sur les vrais noms.

```ts
// --- Commun ---------------------------------------------------------------
export type Id = string;
export type CodeErreur =
  | "NON_CONNECTE" | "INTERDIT" | "INTROUVABLE" | "INVALIDE" | "MAUVAISE_PHASE"
  | "IDENTIFIANT_PRIS" | "TROP_DE_TENTATIVES" | "LIEN_EXPIRE" | "FICHIER_REFUSE" | "COMPTE_DESACTIVE";
export type Resultat<T> =
  | { ok: true; donnees: T }
  | { ok: false; erreur: CodeErreur; message: string; champs?: Record<string, string> };

export type Role = "proprietaire" | "organisateur" | "membre";
export type ImageRef = { url: string; urlVignette: string; largeur: number; hauteur: number };
export type MediaRef = { id: Id; type: "image" | "video"; url: string; vignette: string; pret: boolean };
export type MembreDTO = { compteId: Id; nomAffiche: string; photo: ImageRef | null };
export type MoiDTO = MembreDTO & { identifiant: string; role: Role; adminSite: boolean; aMotDePasse: boolean;
  passkeys: { id: string; nom: string }[] };

// --- Catalogue ------------------------------------------------------------
export type TypeOeuvre = "artiste" | "son" | "album" | "film" | "serie" | "anime" | "jeu" | "livre" | "personnage" | "lien" | "libre";
export type SourceQuestion = Exclude<TypeOeuvre, "lien"> | "ecran" | "tout"; // ecran = série ou anime
export type OeuvreDTO = {
  cle: string;            // "deezer:123", "libre:texte normalisé"… : identifie aussi un résultat de recherche pas encore enregistré
  type: TypeOeuvre; titre: string; sousTitre: string | null; annee: string | null;
  affiche: ImageRef | null; aUnExtrait: boolean; url: string | null;
};

// --- Édition --------------------------------------------------------------
export type Phase = "preparation" | "ouverte" | "close" | "publiee";
export type TypeQuestion = "note" | "mot" | "classement" | "choix" | "choix_multiple" | "membre" | "moment";
export type QuestionDTO = {
  id: Id; code: string; theme: string; titre: string; aide: string | null; type: TypeQuestion;
  source: SourceQuestion | null; maxChoix: number; options: string[] | null; secrete: boolean;
  lAnDernier: string[] | null; // 4 premiers résultats de l'édition précédente
};
export type Valeur =
  | { type: "note"; note: number }
  | { type: "mot"; texte: string }
  | { type: "classement"; oeuvres: OeuvreDTO[] }       // à l'envoi, seules les `cle` comptent
  | { type: "choix"; option: string }
  | { type: "choix_multiple"; options: string[] }
  | { type: "membre"; compteId: Id; texte?: string }
  | { type: "moment"; texte?: string; media?: MediaRef };

export type EditionResumeDTO = { id: Id; nom: string; numero: number; annee: number; origine: "site" | "archive"; phase: Phase };
export type EditionDTO = EditionResumeDTO & {
  themes: { nom: string; questions: QuestionDTO[] }[];
  mesReponses: Record<Id, Valeur>;          // clé = id de la question
  progression: { repondues: number; total: number };
  participants: MembreDTO[];                // pour les questions « membre »
};
export type SuggestionsDTO = { succes: OeuvreDTO[]; dejaChoisies: OeuvreDTO[] }; // dejaChoisies : sans chiffres, mis à jour toutes les heures

// --- Organisateur et résultats --------------------------------------------
export type ParticipationDTO = { participants: { membre: MembreDTO; repondues: number }[]; total: number };
export type ResultatQuestionDTO = {
  question: QuestionDTO; nbReponses: number;
  classement?: { oeuvre: OeuvreDTO; points: number; premiers: number; rang: number }[]; // 5 premiers
  totaux?: { libelle: string; membre?: MembreDTO; nb: number }[];                        // choix, choix multiple, membre
  moyenne?: number;                                                                       // note
  signees?: { membre: MembreDTO; valeur: Valeur }[];                                      // questions signées
};
export type PalmaresDTO = { edition: EditionResumeDTO; resultats: ResultatQuestionDTO[]; predictionsPrecedentes: string[] | null };
```

| Domaine | Lectures | Actions |
|---|---|---|
| Comptes | `moi()` | `sInscrire({pseudo, motDePasse?})`, `seConnecter(...)`, `seDeconnecter()`, `modifierProfil(...)`, `changerMotDePasse(...)`, `supprimerPasskey(id)`, `utiliserReinitialisation({jeton, motDePasse?})` |
| Édition | `editionEnCours()`, `edition(id)`, `suggestions(questionId)`, `historique(): EditionResumeDTO[]` | `repondre(questionId, valeur \| null)` |
| Organisateur | `participation(editionId)`, `comptes()`, `resultats(editionId)` (dès `close`) | `changerPhase(editionId, phase)`, `desactiverCompte(id)`, `creerLienReinitialisation(id)`, `changerRole(id, role)` (admin) |
| Palmarès | `palmares(editionId)` (dès `publiee`) | – |

| Route HTTP | Rôle |
|---|---|
| `GET /api/sante` | 200 `{"statut":"ok"}` si l'application et la base répondent, 503 sinon ; aucune donnée |
| `GET /api/catalogue/recherche?source=&q=` | 12 résultats maximum (`OeuvreDTO[]`), connectés seulement |
| `GET /api/catalogue/vignette/[cle]` | affiche passée par notre serveur |
| `GET /api/catalogue/extrait/[cle]` | extrait audio passé par notre serveur |
| `POST /api/fichiers` · `GET /api/fichiers/[id]` | envoi (photo ou vidéo) et lecture d'un fichier |
| `GET /api/editions/[id]/palmares/image` | image PNG du palmarès |
| `POST /api/auth/passkey/...` | les 4 étapes des passkeys |

---

## 11. Le socle technique (T0)

**Qui** : le chef de projet (propriétaire de `package.json` et de la configuration racine). Rien ici ne change la pile par défaut : **il peut démarrer tout de suite**.

**Comment** : `create-next-app@16.5` (TypeScript, Tailwind, ESLint, App Router, dossier `src/`, alias `@/*`), puis :

| Fichier | Contenu | Propriétaire ensuite |
|---|---|---|
| `package.json`, `package-lock.json` | dépendances et scripts ci-dessous, `"engines": { "node": ">=26" }` | chef de projet |
| `.nvmrc` | `26` | chef de projet |
| `next.config.ts` | `output: "standalone"`, `poweredByHeader: false`, `images: { unoptimized: true }`, `serverExternalPackages: ["sharp", "@node-rs/argon2"]` | chef de projet |
| `tsconfig.json` | `strict: true`, alias `@/*` | chef de projet |
| `eslint.config.mjs`, `postcss.config.mjs` | configuration Next.js et Tailwind 4 | chef de projet |
| `vitest.config.ts` | `tests/unitaires/**` | chef de projet |
| `playwright.config.ts` | `tests/navigateur/**`, projets « iPhone » (390 px) et ordinateur | chef de projet |
| `drizzle.config.ts` | schéma `db/schema/`, migrations `db/migrations/` | chef de projet |
| `.gitignore` | `node_modules`, `.next`, `.env*` sauf `.env.exemple`, rapports de test, `/donnees` | chef de projet |
| `.env.exemple` | noms des variables sans valeur : `DATABASE_URL`, `ORIGINE_SITE`, `RP_ID`, `DOSSIER_FICHIERS`, `NOM_ENVIRONNEMENT`, `CLE_REPONSES`, `TMDB_CLE` | chef de projet |
| `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/globals.css` | accueil provisoire | dev-front |
| `db/`, `src/lib/`, `src/server/`, `src/app/api/` | dossiers vides (`.gitkeep`) | dev-back |
| `tests/unitaires/exemple.test.ts`, `tests/navigateur/accueil.spec.ts` | un test trivial chacun | testeur |

**Scripts** : `dev`, `build`, `start` (`node .next/standalone/server.js`), `lint`, `typecheck` (`tsc --noEmit`), `test` (`vitest run`), `e2e` (`playwright test`), `db:generate`, `db:migrate`, `db:seed` (5 comptes de test), `db:importer` (fichiers de `db/editions/`).

**Dépendances** : `next@16.5.x`, `react`, `react-dom`, `drizzle-orm`, `postgres`, `zod`, `sharp`, `@node-rs/argon2`, `@simplewebauthn/server`, `@simplewebauthn/browser`, `server-only` ; pour le développement : `typescript` (version installée par `create-next-app@16.5`), `drizzle-kit`, `tsx`, `vitest`, `@playwright/test`, `eslint`, `eslint-config-next`, `tailwindcss`, `@tailwindcss/postcss`.

**Hors T0** : `/api/sante` (B6, dev-back), `Dockerfile` (avec `ffmpeg`) et `verifier.yml` (mise-en-ligne). `verifier.yml` a besoin de Node 26, d'un service PostgreSQL 18, puis de `npm ci`, `lint`, `typecheck`, `db:migrate`, `test`, `npx playwright install --with-deps chromium webkit`, `e2e`. Dans les tests, les connecteurs du catalogue sont simulés : aucune requête externe pendant les vérifications.

---

## 12. Plan de découpage

```
T0 socle (chef) ─► B0 contrat + simulation (dev-back)
  ├─► B1 base commune, communauté, accès ─► B2 comptes (sécurité)
  │        ├─► B6 /api/sante
  │        ├─► B3 éditions, questions, import 2025 et 2026 ─► B4 réponses secrètes, clôture, résultats (sécurité) ─► B8 image du palmarès
  │        ├─► B5 catalogue (connecteurs, cache, vignettes, extraits)
  │        └─► B7 photos et vidéos
  ├─► F1 socle visuel ─► F2 comptes │ F3 questionnaire │ F4 recherche et podium │ F5 coulisses et mode présentation │ F6 palmarès et historique
  └─► Q1 scénarios ─► Q2 tests « interdits » ─► Q3 parcours complet
```

| Tâche | Rôle | Fichiers | Dépend de |
|---|---|---|---|
| T0 · Socle | chef de projet | fichiers racine (section 11) | – |
| B0 · Contrat et simulation | dev-back | `src/lib/types.ts`, `src/server/lecture/`, `src/server/actions/`, `src/server/simulation/` | T0 |
| B1 · Base commune, communauté, rôles, accès | dev-back | `db/schema/commun.ts`, `db/migrations/`, `db/seed.ts`, `src/server/db.ts`, `src/server/acces.ts` | B0 |
| B2 · Comptes : inscription, passkeys, sessions, réinitialisation, désactivation, anti-abus | dev-back | `src/server/auth/`, `src/app/api/auth/` | B1 · **relecture sécurité** |
| B3 · Éditions, thèmes, questions, phases, import des fichiers d'édition | dev-back | `db/schema/awards.ts`, `db/editions/`, `db/scripts/importer.ts`, `src/server/awards/` | B1 |
| B4 · Réponses signées et secrètes, « déjà choisis », clôture et résultats | dev-back | `src/server/reponses/`, `src/server/chiffrement.ts` | B3, B5 · **relecture sécurité** |
| B5 · Catalogue : connecteurs, cache, vignettes, extraits | dev-back | `db/schema/catalogue.ts`, `src/server/catalogue/`, `src/app/api/catalogue/` | B1 (+ accord du PO sur les sources) |
| B6 · `/api/sante` | dev-back | `src/app/api/sante/` | B1 |
| B7 · Photos et vidéos (file `ffmpeg`) | dev-back | `src/server/fichiers/`, `src/app/api/fichiers/` | B1 |
| B8 · Image du palmarès | dev-back | `src/app/api/editions/[id]/palmares/image/`, `src/server/polices/` | B4, `docs/design/style.md` |
| F1 · Socle visuel, composants, infobulle | dev-front | `src/styles/`, `src/components/ui/`, `src/app/layout.tsx` | T0, `style.md` |
| F2 · Inscription, connexion, profil | dev-front | `src/app/(comptes)/`, `src/components/comptes/` | F1, B0 |
| F3 · Accueil, questionnaire (thèmes, progression, tous les types sauf classement) | dev-front | `src/app/page.tsx`, `src/app/(public)/`, `src/app/jungles/`, `src/components/questions/` | F1, B0 |
| F4 · Classement : recherche, podium à glisser, extraits | dev-front | `src/components/classement/` | F3 |
| F5 · Coulisses et mode présentation | dev-front | `src/app/coulisses/`, `src/components/presentation/` | F3 |
| F6 · Palmarès, historique, image | dev-front | `src/app/palmares/`, `src/components/palmares/` | F3 |
| Q1 · Scénarios de test | testeur | `docs/qualite/awards-2026.md` | découverte |
| Q2 · Tests « interdits » : réponse secrète d'un autre, résultats avant clôture, actions d'organisateur, compte désactivé, zone publique sans données de membres, base lue sans la clé | testeur | `tests/unitaires/acces/`, `tests/navigateur/interdits/` | B1 à B5 |
| Q3 · Parcours complet à 5 comptes en largeur téléphone, mode présentation, 4G simulée | testeur | `tests/navigateur/parcours/` | F2 à F6 |

Fichiers à ajouter aux listes de `CLAUDE.md` : `db/editions/` et `db/scripts/` → dev-back ; polices dans `public/polices/` → dev-front.

---

## 13. Besoins d'hébergement

| Ressource | Estimation | VPS-1 (2 cœurs, 4 Go, 40 Go) |
|---|---|---|
| Mémoire | PostgreSQL ~300 Mo, application ~250 Mo × 2 (préproduction et production), Caddy ~50 Mo, `ffmpeg` ou `sharp` en pointe ~400 Mo, système ~300 Mo → **environ 1,6 Go** | oui, marge × 2,5 |
| Processeur | Faible, sauf la réduction d'une vidéo : environ 30 s à 2 min sur un cœur, une à la fois. Pas de construction sur le serveur | oui |
| Disque | Système et Docker ~5 Go, images de l'application ~2 Go, vidéos ~1 Go par édition, photos et affiches ~300 Mo, sauvegardes de 14 nuits ~3 Go → **moins de 15 Go** | oui, marge × 2,5 |
| Trafic | Moins de 10 Go par mois | oui (illimité) |
| Réseau sortant | L'application contacte les 5 sources du catalogue (si le PO les accepte), rien d'autre | à autoriser vers ces seules adresses si possible |

**Verdict : le VPS-1 suffit.**

Pour mise-en-ligne :
- **nouveaux secrets** saisis par le PO : `CLE_REPONSES` (une valeur aléatoire par environnement, **jamais copiée dans les sauvegardes** ; la perdre pendant les réponses bloque l'édition en cours) et `TMDB_CLE` (si TMDB est accepté) ;
- `ffmpeg` dans l'image Docker de l'application ;
- Caddy : envois jusqu'à 100 Mo sur `/api/fichiers` ; journaux d'accès sans contenu des requêtes ;
- PostgreSQL : `log_statement = none` ; deux rôles (`minax_migrations`, `minax_app`) ;
- volume pour `DOSSIER_FICHIERS` (photos, vidéos, affiches, extraits), dans la sauvegarde de nuit ;
- import des fichiers d'édition (`db:importer`) après les migrations, à chaque déploiement.

---

## 14. Décisions proposées

À recopier dans `docs/decisions.md` après arbitrage.

1. **Pile** : Next.js 16.5 (dernier correctif), Node.js 26, PostgreSQL 18, Drizzle + postgres.js, Tailwind 4. *Écarté* : PostgreSQL 19 (trop récent).
2. **Comptes dans notre code** (argon2id, SimpleWebAuthn, sessions selon The Copenhagen Book), sans e-mail. *Écarté* : Better Auth, qui exige un e-mail. Relecture sécurité obligatoire.
3. **Communauté unique en V1** : la brique « groupes » est gardée dans la base mais pas affichée. Inscription ouverte, avec des protections contre les abus et la désactivation de compte par l'organisateur.
4. **Le questionnaire de l'aperçu est le modèle des Awards** : `edition` → `theme` → `question` (7 types), `code` stable d'une édition à l'autre pour « L'an dernier ».
5. **Réponses secrètes modifiables** : un code HMAC pour retrouver la sienne, le contenu chiffré en AES-256-GCM, une clé hors de la base, effacement à la clôture et totaux seuls conservés. *Écarté* : le vote définitif (le PO veut pouvoir modifier), une table de bulletins en clair.
6. **Classements** : 3, 2 et 1 points, départage par nombre de 1res places puis ex æquo, 5 nommés.
7. **Catalogue commun `oeuvre`** avec un connecteur par source, passant toujours par notre serveur, avec copie locale, cache et texte libre en secours. Sources à valider par le PO.
8. **Cérémonie V1 = mode présentation partagé sur Discord**, sans temps réel. *Écarté pour la V1* : synchronisation des téléphones par SSE (prête à ajouter).
9. **Éditions décrites dans des fichiers du dépôt** (`db/editions/`), 2025 importée comme archive. *Écarté pour la V1* : écran d'édition des questions.
10. **Photos réduites, jamais refusées pour leur taille ; vidéos réduites par `ffmpeg`** (720p, 60 s).
11. **Pas de RLS générale en V1** ; deux rôles de base de données.
12. **Contrat d'abord** (B0) et **socle T0** par le chef de projet ; `/api/sante` reste à dev-back.

---

## 15. Questions pour le PO (à regrouper par le chef de projet)

1. **Un seul questionnaire au lieu de « propositions puis vote » ?** Recommandation : oui, comme ton aperçu. Pourquoi : un seul passage pour les amis, et les 5 nommés sortent tout seuls des réponses.
2. **Quelles questions sont secrètes ?** Recommandation : classements, choix et « membre » secrets ; note, mot et moment signés. Pourquoi : les votes restent secrets, et les réponses personnelles sont drôles justement parce qu'on sait qui les a écrites.
3. **Accepter 5 sources externes pour la recherche d'œuvres** (Deezer, TMDB, AniList, Steam, Open Library) ? Recommandation : oui, toujours via notre serveur, avec copie chez nous. Pourquoi : sans elles, il n'y a ni affiches ni extraits, et une panne de source ne casse rien grâce au texte libre. TMDB demande que tu crées un compte gratuit.
4. **Cérémonie : ton écran partagé sur Discord, sans synchronisation des téléphones ?** Recommandation : oui pour la V1. Pourquoi : beaucoup plus simple, et Discord montre déjà la même chose à tout le monde.
5. **Vidéos dans « moment » ?** Recommandation : oui, réduites automatiquement, 60 secondes maximum. Pourquoi : le serveur suffit et les vidéos restent légères.
6. **Que voit-on sans compte ?** Recommandation : seulement l'accueil et les futurs jeux simples ; questionnaire, palmarès et historique réservés aux comptes. Pourquoi : les photos et les réponses des amis ne sont pas sur Internet pour tout le monde.
7. **Questions de l'édition écrites dans un fichier par l'équipe, sans écran pour les modifier en V1 ?** Recommandation : oui. Pourquoi : c'est plus rapide à livrer, et tu nous dis simplement quoi changer.
8. **« Déjà choisis par d'autres » : sans chiffres, mis à jour toutes les heures ?** Recommandation : oui. Pourquoi : cela aide à répondre sans révéler qui vient de choisir quoi.

---

## Sources (consultées le 16/12/2026)
- Next.js 16.5 : https://nextjs.org/blog/next-16-5 ; correctif de décembre : https://nextjs.org/blog/upcoming-nextjs-security-release-december-2026
- Node.js : https://endoflife.date/nodejs · PostgreSQL 19 : https://postgresql.org/about/news/postgresql-19-released-3449
- Better Auth : https://better-auth.com/docs/plugins/passkey , https://better-auth.com/docs/plugins/username
- Sessions (fin de Lucia, The Copenhagen Book) : https://github.com/lucia-auth/lucia
- TMDB (gratuit non commercial, clé, mention) : https://developer.themoviedb.org/docs/faq
- AniList (limites de requêtes) : https://docs.anilist.co/guide/rate-limiting
- Deezer (API sans offre payante, quota) : https://support.deezer.com/hc/en-gb/articles/360011538897-Deezer-FAQs-For-Developers
- Emojis chargés à distance par `next/og` : https://html-to-image-web.pages.dev/articles/why-vercel-og-fails-on-emoji-and-how-to-fix-it/
- Versions des paquets : registre npm, 16/12/2026
