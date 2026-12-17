# Cadrage · Awards 2026

> **Remplacé en partie le 16/12/2026** : pas de groupes en V1, questionnaire The Jungles à la place de « propositions puis vote », réponses modifiables jusqu'à la clôture. Ce qui fait foi : `docs/briefs/awards-2026.md`, `docs/decisions/` et `docs/architecture/awards-2026.md`.

- **Brief** : `docs/briefs/awards-2026.md`
- **Rédigé par** : chef de projet (étape 1 du circuit de `CLAUDE.md`), le 2026-12-16
- **Statut** : prêt pour la découverte

> Il n'y a pas de fiche `chef-de-projet` dans `.claude/agents/` : le cadrage est fait selon le circuit de `CLAUDE.md` et l'étape 1 de `.claude/skills/lancer-equipe/SKILL.md`.

---

## 1. En bref (pour le PO)

- La fonctionnalité se découpe en **6 blocs** : comptes et groupe d'amis, édition et phases, propositions, votes secrets, cérémonie en direct, palmarès.
- La découverte peut démarrer **tout de suite, à trois en parallèle** (chercheur, designer, architecte), chacun dans ses propres fichiers. En même temps, la mise en ligne prépare le domaine et le serveur OVHcloud.
- **18 questions** te reviennent (section 6). Aucune ne bloque la découverte : l'équipe part sur mes recommandations et s'ajustera à tes réponses.
- **Aucune nouvelle dépendance externe** n'est prévue pour la version 1. Les passkeys (Face ID / Touch ID) sont gérées par le téléphone lui-même et par notre code, sans service extérieur.

---

## 2. Ce qu'on construit : les 6 blocs

| # | Bloc | Ce que voient les amis | Critères du brief couverts |
|---|---|---|---|
| A | **Groupe d'amis et comptes** (brique commune du site) | Créer un groupe, partager un lien d'invitation, rejoindre avec un pseudo + mot de passe ou passkey + photo optionnelle, se reconnecter, réinitialiser son mot de passe via un lien donné par l'organisateur | Groupes, invitation par lien, comptes · données visibles par les seuls membres |
| B | **Édition et phases** | L'organisateur crée « Awards 2026 » dans son groupe, ouvre et ferme les phases : propositions → votes → cérémonie → palmarès. Tout le monde voit la phase en cours | Une édition avec trois phases que l'organisateur ouvre et ferme |
| C | **Propositions** | Liste de catégories par défaut, catégories suggérées par les membres, nommés (texte + lien ou image en option) | Catégories, nommés |
| D | **Votes secrets** | Un vote par catégorie et par membre, sans que personne (même l'organisateur, même en lisant la base) ne puisse savoir qui a voté quoi | Votes secrets |
| E | **Cérémonie en direct** | L'organisateur révèle les gagnants un par un avec une animation ; tous les connectés voient la révélation en même temps | Cérémonie en direct, « donne envie d'être là » |
| F | **Palmarès** | Une jolie page récapitulative, et un moyen de la partager dans le groupe WhatsApp / Discord | Palmarès |

En transversal : **mobile first** (390 px), pages rapides en 4G, en français, joli et fun.

### Ce qu'on ne fait pas maintenant, mais qu'on ne bloque pas
Tier lists, partage d'œuvres, mini-jeux, réactions et commentaires (hors cérémonie, voir question 10), plusieurs éditions par groupe, notifications.
**Conséquence pour l'architecture** : le groupe d'amis, ses membres et les invitations ne doivent rien savoir des Awards. Une édition d'Awards « appartient » à un groupe, comme le feront demain une tier list ou un mini-jeu. Le modèle doit permettre plusieurs éditions par groupe même si l'écran n'en montre qu'une.

---

## 3. Découverte : qui produit quoi, dans quels fichiers

Les trois rôles démarrent **en même temps**, à partir du brief et de ce cadrage. Leurs fichiers ne se chevauchent pas.

| Rôle (fiche) | Fichiers qu'il crée ou modifie | Ne touche pas |
|---|---|---|
| Chercheur produit (`.claude/agents/chercheur-produit.md`) | `docs/recherche/awards-2026.md` | tout le reste |
| Designer (`.claude/agents/designer.md`) | `docs/design/awards-2026/parcours.md`, `docs/design/awards-2026/maquettes.html`, `docs/design/style.md` | tout le reste |
| Architecte (`.claude/agents/architecte.md`) | `docs/architecture/awards-2026.md` | `docs/hebergement.md` (voir plus bas), tout le reste |

### 3.1 Chercheur produit → `docs/recherche/awards-2026.md`
Le contenu demandé par sa fiche (résumé, existant, réponses, idées waouh, pièges), avec en plus :
1. **Les 6 questions ouvertes du brief**, chacune avec une recommandation claire.
2. **Les questions produit de la section 6 de ce cadrage** sur lesquelles la recherche apporte quelque chose : départage des égalités (Q5), vote pour soi (Q6), visibilité des nommés (Q7), tri des nommés (Q8), affichage des scores en cérémonie (Q11), réactions pendant la cérémonie (Q10). Pour chacune : « ma recommandation confirme / contredit celle du cadrage, parce que… ».
3. **Une liste de 12 à 15 catégories par défaut** prête à l'emploi, en français, ton « entre potes », réparties entre catégories « œuvres » (film, série, jeu, album…), « amis » (le plus en retard, la meilleure excuse…) et « moments ».
4. **Ce qui rend une révélation en direct mémorable** : rythme, suspense, sons, animations, réactions. Préciser ce qui marche sur téléphone (le son ne démarre qu'après un geste de l'utilisateur, par exemple).

**Échanges** : envoyer au chef de projet, dès qu'elles existent, les trouvailles utiles au designer (cérémonie, catégories) et à l'architecte (départage, visibilité, réactions), sans attendre la fin. Le chef de projet les transmet.

### 3.2 Designer → `docs/design/`
- `docs/design/awards-2026/parcours.md` et `docs/design/awards-2026/maquettes.html` comme le dit sa fiche.
- `docs/design/style.md` : **à la racine de `docs/design/`**, parce que c'est le style de tout le site, pas seulement des Awards (décision de ce cadrage, pour éviter un style par fonctionnalité).

**Écrans minimum à couvrir** (chacun avec ses états vide, chargement, erreur, « phase pas encore ouverte », « une seule personne dans le groupe ») :
1. Accueil du site « La Commande du Minax » (non connecté).
2. Rejoindre via un lien d'invitation : pseudo, mot de passe ou passkey, photo optionnelle. Lien expiré ou révoqué.
3. Connexion (mot de passe ou passkey) et réinitialisation via un lien donné par l'organisateur.
4. Page du groupe : membres, édition en cours, lien d'invitation (pour l'organisateur).
5. Tableau de bord de l'édition : phase en cours, ce que j'ai à faire, ce qui reste.
6. Organisateur : créer l'édition, gérer les catégories (liste par défaut, valider les suggestions), trier les nommés, ouvrir / fermer chaque phase, voir la participation.
7. Propositions : suggérer une catégorie, proposer un nommé (texte, lien, image, ou « un membre du groupe »).
8. Votes : catégorie par catégorie, écran de confirmation, « tu as voté dans 7 catégories sur 12 ».
9. Cérémonie, côté organisateur : la « télécommande » (catégorie suivante, révéler).
10. Cérémonie, côté membre : attente, suspense, révélation, réactions éventuelles, « tu as rejoint en retard ».
11. Palmarès et son partage.
12. Gestion des membres par l'organisateur : retirer quelqu'un, générer un lien de réinitialisation, révoquer le lien d'invitation.

**Échanges** : dire à l'architecte (via le chef de projet) toute donnée qu'un écran demande et qui manquerait à son modèle. Envoyer le lien des maquettes dès qu'un écran est prêt.

### 3.3 Architecte → `docs/architecture/awards-2026.md`
Le contenu demandé par sa fiche (modèle de données en Mermaid, règles d'accès, contrat front/back, plan de découpage, temps réel), avec ces points d'attention :
1. **Brique commune** : `groupe`, `membre`, `invitation`, `compte` séparés des tables Awards (voir section 2).
2. **Vote secret** : expliquer comment on empêche le double vote sans pouvoir relier un vote à une personne, **y compris par l'heure d'enregistrement, l'ordre des lignes ou les journaux du serveur**. Dire si on peut ou non permettre de modifier son vote (voir Q9) : c'est le point le plus délicat.
3. **Petits groupes** : avec 5 votants, des chiffres exacts peuvent trahir des votes. Dire ce que l'API renvoie à la cérémonie (voir Q11).
4. **Règles d'accès** : vérifiées côté serveur dans des fonctions centralisées. Dire si on ajoute en plus la sécurité ligne par ligne de PostgreSQL (« RLS », que la fiche sécurité mentionne) ou non, et pourquoi.
5. **Temps réel** : SSE ou WebSocket, servi par notre application, avec ce qui se passe si un téléphone perd la connexion pendant la cérémonie.
6. **Fichiers** : photos de profil et images de nommés stockées sur notre disque ; taille maximale, formats, redimensionnement.
7. **Besoins d'hébergement** (mémoire, disque, trafic) : **dans son propre fichier**, section « Besoins d'hébergement ». L'hébergeur est déjà choisi (OVHcloud VPS-1) et `docs/hebergement.md` est en cours chez le thread mise-en-ligne : l'architecte ne le modifie pas, il vérifie seulement que le VPS-1 suffit et le signale au chef de projet si ce n'est pas le cas.
8. **Plan de découpage** : préciser la section 4 ci-dessous (tâches, fichiers, dépendances), et le contrat qui deviendra `src/lib/types.ts`.

### 3.4 En parallèle : mise en ligne (thread séparé, hors de ce cadrage)
Domaine, setup OVHcloud, automatisations GitHub. Fichiers : `deploy/`, `Dockerfile`, `.github/`, `docs/livraison/`, `docs/dependances.md`, `docs/hebergement.md`. Les trois rôles de la découverte n'y touchent pas.

### 3.5 Règles communes pendant la découverte
- **Fichiers partagés** (`docs/decisions.md`, `docs/journal.md`) : plusieurs branches qui ajoutent une ligne à la fin du même fichier créent des conflits Git. Donc :
  - chaque rôle écrit ses décisions dans une section **« Décisions proposées »** à la fin de son propre fichier ; le chef de projet les recopie dans `docs/decisions.md` après arbitrage ;
  - chaque rôle ajoute bien sa ligne dans `docs/journal.md` ; en cas de conflit à la fusion, le chef de projet garde toutes les lignes.
- **Questions au PO** : on ne l'attend pas. Chaque rôle part sur la recommandation de la section 6, la note comme hypothèse, et s'ajustera.
- **Une tâche = une branche = une pull request**, avec une description en langage simple.

---

## 4. Construction : plan provisoire

L'architecte le précisera. Il sert à repérer dès maintenant les dépendances et les conflits de fichiers.

### 4.1 Étape préalable : le socle technique (chef de projet)
Le projet Next.js n'existe pas encore. Il faut l'initialiser **avant** la construction, et idéalement **pendant la découverte**, car la mise en ligne en a besoin pour écrire le `Dockerfile` et `verifier.yml`.
- **T0 · Socle** : Next.js + TypeScript + Tailwind, `output: "standalone"`, scripts `lint`, `test` (Vitest), `e2e` (Playwright), `.gitignore` qui exclut `.env*`.
- Fichiers : `package.json`, fichier de verrouillage, `next.config.ts`, `tsconfig.json`, config ESLint, config PostCSS/Tailwind, `vitest.config.ts`, `playwright.config.ts` (tous au chef de projet), plus une page d'accueil provisoire dans `src/app/` qui sera ensuite **remise à `dev-front`**.
- Le seul risque : que l'architecte propose une autre pile que celle par défaut. C'est peu probable ; si c'est le cas, on refait le socle.

### 4.2 Tâches par rôle (provisoire)

| Tâche | Rôle | Fichiers (indicatif) | Dépend de |
|---|---|---|---|
| B1 · Base de données, groupe, membres, invitations | dev-back | `db/`, `src/lib/types.ts`, `src/server/groupes/` | T0, architecture |
| B2 · Comptes : mot de passe (argon2id), passkeys, sessions, lien de réinitialisation | dev-back | `src/server/auth/`, `src/app/api/auth/` | B1 |
| B3 · Éditions et phases, catégories, nommés, envoi d'images | dev-back | `src/server/awards/`, `src/app/api/awards/` | B1 |
| B4 · Votes secrets et calcul des résultats (départage) | dev-back | `src/server/votes/` | B3 |
| B5 · Temps réel de la cérémonie | dev-back | `src/server/temps-reel/`, `src/app/api/ceremonie/` | B4 |
| B6 · Page `/sante` (application + base) | dev-back | `src/app/api/sante/` | B1 |
| F1 · Socle visuel : couleurs, typos embarquées, composants | dev-front | `src/styles/`, `src/components/ui/` | T0, `style.md` |
| F2 · Rejoindre, connexion, réinitialisation | dev-front | `src/app/(comptes)/` | F1, maquettes |
| F3 · Groupe, édition, tableau de bord, écrans organisateur | dev-front | `src/app/groupe/` | F1 |
| F4 · Propositions et votes | dev-front | `src/app/groupe/[id]/awards/` | F3 |
| F5 · Cérémonie (organisateur et membre, animations) | dev-front | `src/app/…/ceremonie/`, `src/components/ceremonie/` | F3 |
| F6 · Palmarès et partage | dev-front | `src/app/…/palmares/` | F3 |
| Q1 · Scénarios de test à partir du brief | testeur | `docs/qualite/` | brief (peut démarrer dès la fin de la découverte) |
| Q2 · Tests « interdits » : autre groupe, secret du vote, changer de phase sans être organisateur | testeur | `tests/` | Q1, puis B1 à B4 |
| Q3 · Parcours complet à 5 comptes sur téléphone, et vitesse en 4G | testeur | `tests/` | Q1, puis F2 à F6 |

`dev-front` travaille avec des données simulées conformes au contrat de l'architecte tant que le back n'est pas prêt.

**Point de vigilance** : la page `/sante` est demandée par la fiche mise-en-ligne, mais `src/app/api/` appartient à `dev-back`. Le thread mise-en-ligne ne doit pas la créer lui-même : c'est la tâche B6.

### 4.3 Chemin critique
```
Cadrage
  ├─► Découverte (chercheur ‖ designer ‖ architecte)  ──► Arbitrages du chef + réponses du PO
  ├─► T0 Socle technique                               ──┤
  └─► Mise en ligne : domaine, serveur, automatisations ─┤
                                                         ▼
                                   Construction (back ‖ front ‖ testeur)
                                                         ▼
                        Préproduction (il faut que le serveur et le domaine soient prêts)
                                                         ▼
                              Vérification (testeur ‖ sécurité) → Livraison → le PO approuve
```
Ce qui peut retarder le plus : **le domaine et le serveur**, qui dépendent d'achats que seul le PO peut faire. Mieux vaut les lancer maintenant pour qu'ils soient prêts à la fin de la construction.

Suggestion facultative : une relecture du modèle de l'architecte par `securite` à la fin de la découverte (secret du vote, isolation des groupes), avant d'écrire le code. Elle coûte peu et évite de refaire la base plus tard.

---

## 5. Risques repérés au cadrage

| Risque | Pourquoi c'est important | Ce qu'on fait |
|---|---|---|
| Le vote secret empêche de modifier son vote | Pour changer un vote, il faut retrouver lequel est le sien : c'est exactement le lien qu'on veut rendre impossible | Q9 au PO ; l'architecte détaille les options |
| Petits groupes : les chiffres trahissent les votes | À 5, « 1 vote pour X » peut suffire à deviner qui | Q11 ; pas de chiffres exacts par défaut |
| Partager le palmarès vs données réservées aux membres | Le brief dit les deux | Q12 : une image à partager plutôt qu'une page publique |
| Trop de nommés par catégorie | 15 nommés dispersent les votes et rendent la cérémonie longue | Q8 : l'organisateur trie avant les votes |
| Son et animations sur téléphone | Les téléphones bloquent le son tant qu'on n'a pas touché l'écran ; les animations lourdes ralentissent | Chercheur et designer le traitent |
| Connexion perdue pendant la cérémonie | En 4G, un téléphone décroche facilement | L'architecte prévoit la reconnexion et le rattrapage de l'état |
| Conflits sur les fichiers partagés | Plusieurs branches en parallèle | Règles de la section 3.5 |

---

## 6. Questions pour le PO

Chacune a une recommandation. L'équipe part dessus en attendant ta réponse.

### À trancher en priorité (elles changent ce que verront les amis)

**Q1 · Qui peut créer un groupe sur le site ?**
- Recommandation : **sur invitation seulement**. Toi (administrateur du site) tu crées les groupes, ou tu donnes un lien de création à quelqu'un. Pas d'inscription ouverte à tout Internet.
- Conséquence : pas de spam ni d'inconnus sur ton serveur, coûts maîtrisés. On pourra ouvrir plus tard sans rien casser.

**Q2 · Quelle adresse principale pour le site ?**
- Recommandation : **`lacommandeduminax.com`** (libre au 16/12/2026), avec les autres adresses qui redirigent dessus. `minax.com` est déjà pris depuis 1998 : on ne l'aurait que si son propriétaire le vend.
- Conséquence : c'est le lien que les amis recevront. Le thread mise-en-ligne te présente toutes les options en détail et vérifie les prix.

**Q3 · Quel nom pour les Awards ?**
- Recommandation : **« Les Minax d'Or 2026 »** comme nom par défaut, que l'organisateur d'un groupe peut modifier.
- Conséquence : le nom apparaît sur toutes les pages et sur le palmarès. Le rendre modifiable sert aussi aux autres groupes d'amis.

**Q4 · La cérémonie se fera-t-elle plutôt ensemble dans une même pièce, ou chacun chez soi ?**
- Recommandation : **les deux, en priorité sur téléphone** (chacun voit la révélation sur son écran, que vous soyez ensemble ou en appel), avec un affichage qui rend bien aussi sur un ordinateur branché à la télé.
- Conséquence : oriente le design de la cérémonie. Un vrai « mode télé » dédié pourra venir plus tard.

**Q5 · En cas d'égalité, comment départager ?**
- Recommandation : **ex æquo**, les deux gagnants sont révélés ensemble.
- Conséquence : simple, juste, et personne ne se sent volé. Alternative : l'organisateur tranche en direct, mais c'est lui donner du pouvoir sur le résultat.

**Q6 · A-t-on le droit de voter pour soi-même ?**
- Recommandation : **non**, quand le nommé est un membre du groupe. Pour ça, un nommé peut être « un membre du groupe », choisi dans la liste des membres (avec sa photo).
- Conséquence : plus fair-play et plus joli (photo du membre à la révélation). Pour les nommés en texte libre, le site ne peut pas savoir qui c'est.

**Q7 · Pendant les propositions, voit-on les nommés des autres ?**
- Recommandation : **oui, on voit les nommés, mais pas qui les a proposés**.
- Conséquence : moins de doublons, ça crée de l'attente et des discussions, sans pression sur l'auteur d'une proposition.

**Q8 · Tous les nommés proposés vont-ils au vote ?**
- Recommandation : **non, l'organisateur fait le tri** avant d'ouvrir les votes : il fusionne les doublons et garde jusqu'à 5 ou 6 nommés par catégorie. Les suggestions de catégories des membres passent aussi par lui.
- Conséquence : des votes plus clairs et une cérémonie qui ne traîne pas. L'organisateur a un peu de travail entre les deux phases.

**Q9 · Peut-on modifier son vote ?**
- Recommandation : **non, le vote est définitif**, avec un écran « tu confirmes ? » avant d'envoyer.
- Conséquence : c'est ce qui permet de garantir que **personne, même nous en lisant la base, ne peut savoir qui a voté quoi**. Permettre la modification affaiblirait cette garantie.

**Q10 · Des réactions en direct (emojis) pendant la cérémonie, dès la version 1 ?**
- Recommandation : **oui, juste des emojis qui s'envolent à l'écran** pendant la cérémonie, sans commentaires écrits.
- Conséquence : beaucoup de fun pour peu de travail en plus. Les vrais commentaires restent pour plus tard, comme prévu dans le brief.

**Q11 · À la cérémonie, affiche-t-on le nombre de votes ?**
- Recommandation : **on révèle le gagnant, sans chiffres exacts**.
- Conséquence : dans un groupe de 5, « 1 vote pour Karim » permet souvent de deviner qui a voté. Sans chiffres, le secret tient vraiment.

**Q12 · Comment partager le palmarès dans WhatsApp ou Discord ?**
- Recommandation : **une belle image du palmarès à télécharger et partager**, générée par notre serveur. La page du palmarès reste réservée aux membres.
- Conséquence : on respecte la règle « les données d'un groupe ne sont visibles que par ses membres ». Un lien public serait plus simple, mais n'importe qui pourrait l'ouvrir.

### À valider en bloc (on part dessus sauf avis contraire)

**Q13 · Catégories par défaut** : le chercheur propose une liste de 12 à 15 catégories ; **tu pourras y ajouter vos blagues internes** avant le lancement. Envoie-les quand tu veux.

**Q14 · Voter partout est-il obligatoire ?** Recommandation : **non**, on peut passer une catégorie. Conséquence : personne n'est bloqué par une catégorie qu'il ne connaît pas.

**Q15 · L'organisateur voit-il qui a déjà voté ?** Recommandation : **oui, qui a voté et combien, jamais pour qui**. Conséquence : il peut relancer les retardataires dans le groupe WhatsApp.

**Q16 · Plusieurs organisateurs ?** Recommandation : **oui**, le créateur peut nommer des co-organisateurs. L'organisateur vote comme tout le monde, et le secret s'applique aussi à lui. Conséquence : si tu n'es pas dispo, quelqu'un d'autre peut lancer la cérémonie.

**Q17 · Ceux qui ratent le direct** : recommandation : **ils voient le palmarès complet après la fin de la cérémonie**, pas avant, pour ne pas gâcher la surprise. Conséquence : un « revoir la cérémonie » pourra venir plus tard.

**Q18 · Taille des photos** : recommandation : **5 Mo maximum par image**, réduite automatiquement par notre serveur. Conséquence : le disque de 40 Go du serveur tient très largement, et les pages restent rapides en 4G.

### Côté setup (rappel, géré par le thread mise-en-ligne)
Ce que tu devras faire toi-même, guidé pas à pas : créer ton compte OVHcloud et commander le VPS-1, acheter le domaine choisi, créer une clé SSH, créer les environnements `preprod` et `production` dans GitHub (avec ton approbation obligatoire sur `production`), et saisir les secrets toi-même.

---

## 7. Décisions proposées par ce cadrage

- **Style commun** : `docs/design/style.md` est le style de tout le site (pas un par fonctionnalité).
- **Fichiers partagés en parallèle** : décisions proposées dans le fichier de chaque rôle puis recopiées par le chef de projet ; conflits du journal résolus en gardant toutes les lignes.
- **Besoins d'hébergement** de l'architecte dans `docs/architecture/awards-2026.md`, pas dans `docs/hebergement.md` (déjà décidé et en cours chez mise-en-ligne).
- **Socle technique (T0)** lancé pendant la découverte, par le chef de projet.
- **Brique commune** : groupe, membres, invitations et comptes ne dépendent pas des Awards ; le modèle permet plusieurs éditions par groupe.
