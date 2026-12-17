# Simulation complète du site, comme un ami qui découvre

16/12/2026, 23 h (heure de Paris). Version de `main` au commit 3779781 (PR #48).

## Comment
- Copie locale construite comme la préproduction, vraie base PostgreSQL, 8 comptes (Gobelin, Chat admin, Parrain, Randonneur, Coureur, Gorille, Ours, Durag), navigateur piloté par Playwright.
- Téléphone (390 px, iPhone) et ordinateur (1440 px), en alternance selon les comptes.
- Parcours joué en entier : arrivée sans compte, inscription (passkey et mot de passe), accueil, 37 questions et 10 thèmes (photo comprise), retrait d'un hors sujet, nominations, vote (7 sur 8), cérémonie (141 diapos), palmarès, image, historique 2025, profil, connexion, fiche d'un compte côté admin.
- Préproduction regardée depuis le Mac du PO, en lecture et sans compte (aucun compte créé dessus).
- Limite : le conteneur n'atteint pas les catalogues (Deezer, AniList, Steam, Open Library), donc toutes les œuvres apparaissent en local avec une initiale. En préproduction, la musique, les animes, les jeux et les livres doivent avoir leur affiche ; je n'ai pas pu le vérifier sans compte.
- Captures : `/mnt/project-files/captures/simulation/` (m = téléphone, d = ordinateur, `q/` questions, `v/` vote, `c/` cérémonie, `reference/` aperçu The Jungles).

## Ce qui marche bien
Inscription par passkey en 1 seconde. Chaque réponse est enregistrée tout de suite. Les 6 étapes s'enchaînent sans erreur, avec une confirmation claire avant chaque changement d'étape. Retrait d'un hors sujet simple. Photo envoyée et affichée. Image du palmarès téléchargée. Aucune erreur dans la console, aucune page qui déborde à 390 px, pages rapides en local.

## Bloquant (à régler avant d'inviter la bande)
| # | Écran | Problème | Capture |
|---|---|---|---|
| B1 | Questions à œuvres (25 sur 37), téléphone | La cloche prend le haut de l'écran : les idées sont sous le pli, cachées par la barre « Suivant ». On ne voit aucun titre sans faire défiler. Même chose sur ordinateur. | `m08b-question-categorie-complet.png`, `q/m-gobelin-01.png`, `d14-question-ordinateur.png` |
| B2 | Questions, nommés, vote, cérémonie | Sans affiche, chaque œuvre est un grand carré avec une initiale, le titre en dessous. Films et séries resteront ainsi tant que TMDB n'est pas branché (compte du PO). | `m31-jungles-nominations.png` |
| B3 | Cérémonie | Pas encore un spectacle : la révélation montre une initiale dans un carré, sans affiche, sans points, sans confettis ni son ; la cloche s'ouvre sans animation visible (déjà ouverte à 120 ms). | `c/d-anim-120ms.png`, `c/d-diapo-12.png` |
| B4 | Cérémonie | 141 diapos, 7 par catégorie (nommés, puis 2 diapos par place). Beaucoup trop long pour un live Discord. | `c/d-diapo-01.png` à `c/d-diapo-141.png` |

## Gênant
| # | Écran | Problème | Capture |
|---|---|---|---|
| G1 | Questionnaire, téléphone | Le bouton retour du téléphone fait sortir du questionnaire et ramène à l'accueil, au lieu de revenir à la question d'avant. | (vérifié dans le test, pas de capture) |
| G2 | Connexion | Après un mauvais mot de passe, le pseudo et le mot de passe sont effacés. Si on retape seulement le mot de passe, rien ne se passe. | `m82-connexion-erreur.png`, `m84-connexion-apres-erreur-bloquee.png` |
| G3 | Accueil d'un ami, avant l'ouverture | Inscrit avant l'ouverture des propositions : « Aucune édition ouverte pour le moment », alors que l'accueil visiteur promettait The Jungles 2026 (l'admin voit « L'édition se prépare »). Cul-de-sac. | `m03-apres-inscription.png`, `d02-accueil-admin.png` |
| G4 | Partout | Aucune date : ni fin des propositions, ni ouverture du vote, ni heure de la cérémonie. « Le vote ouvre bientôt », « Rendez-vous pour la cérémonie » sans lien ni heure. | `m30-accueil-nominations.png`, `m40-accueil-ceremonie.png` |
| G5 | Fin du questionnaire | Après la dernière question, retour à la liste des thèmes : pas de « merci », pas de prochaine étape, rien sur la question laissée sans réponse. | `m07-themes-apres.png` |
| G6 | Questions et vote | Le message « Enregistré » se pose sur le bouton « Suivant » et cache son texte à chaque toucher (3 fois par catégorie au vote). | `v/m-gobelin-01.png` |
| G7 | Propositions | Un titre tapé à la main est accepté n'importe où : « Arcane » nommé Artiste de l'année, « Nekfeu » dans Album, « Kendrick Lamar » en découverte série. L'admin doit tout relire. | `m31-jungles-nominations.png` |
| G8 | Admin | Aucun retour en arrière entre deux étapes, et le bouton de l'étape suivante est la première chose de l'écran (« Annoncer les nommés » juste après l'ouverture). Un faux clic ferme les propositions pour tout le monde. | `d05-admin-propositions.png` |
| G9 | Inscription | En choisissant le mot de passe, le bouton rouge reste « Créer avec une passkey » et le vrai bouton (« Créer mon compte ») est secondaire : deux actions principales. | `m02c-mdp-court.png` |
| G10 | Accueil visiteur | Titre en double (en-tête et grand titre), moitié basse vide, rien à voir ni à faire sans compte. | `m01-accueil-visiteur.png` |
| G11 | Onglet Awards après le palmarès | Page presque vide avec un seul bouton « Voir le palmarès » : un toucher de plus pour rien. | `m50-accueil-palmares.png` |

## Finition
| # | Écran | Problème | Capture |
|---|---|---|---|
| F1 | Questions | « Suivant » attend 0,6 s après chaque œuvre (la cloche se ferme), 25 fois : la suite paraît lente. | — |
| F2 | Questions | Les 10 icônes de thèmes n'ont pas de nom ; Anime = bulle de dialogue, Culture = page : on ne devine pas. | `q/m-gobelin-01.png` |
| F3 | Questions | La ligne « 2025 · … » n'est pas expliquée (l'aperçu disait « L'an dernier »). | `m10-question-mot.png` |
| F4 | Questions | « Ta découverte » (Culture) est la seule question à œuvre sans aucune idée : les 8 comptes l'ont laissée vide. | `m08-question-sans-idees.png` |
| F5 | Vote | L'aide des propositions reste affichée au vote (« Colle un lien ou tape un nom » sur Brainrot). | `v/m-gobelin-12.png` |
| F6 | Mes réponses | Liste de textes sans aucune affiche. | `m11-recap.png` |
| F7 | Propositions | Quand l'admin retire une proposition, son auteur la voit disparaître sans explication. | `m22-admin-apres-retrait.png` |
| F8 | Nommés | Mur de carrés à initiale (15 catégories, jusqu'à 8 chacune), très long à faire défiler. | `m31b-jungles-nominations-complet.png` |
| F9 | Cérémonie | Diapo des memes et des moments : la 2e rangée est coupée en bas. | `c/d-diapo-105.png` |
| F10 | Cérémonie, téléphone | Commandes qui débordent (« Plein écran » coupé, « 12 / 141 » sur trois lignes). | `c/m-diapo-telephone-12.png` |
| F11 | Cérémonie | Les diapos d'attente contiennent en texte caché l'initiale du gagnant d'avant : un lecteur d'écran lit le mauvais nom. | — |
| F12 | Palmarès | Long, sans image ni podium ; « Voir les 1 autres » ; deux ex æquo affichés 1 et 2 avec les mêmes points (expliqué seulement dans l'infobulle). | `m51b-palmares-complet.png` |
| F13 | Image du palmarès | Encore en style neutre (gris, pas de jaune ni de cloche), espaces entre les mots irréguliers. | `palmares-image-telechargee.png` |
| F14 | Palmarès 2025 | Réponses numérotées comme un classement, même la note (« 1 · 6,8/10 »). | `m61-palmares-2025.png` |
| F15 | Profil | La passkey s'affiche « Passkey / Passkey », sans appareil ni date ; « Ajouter cet appareil » proposé sur l'appareil qui en a déjà une. | `m70-profil.png` |
| F16 | Inscription | L'erreur « Ce pseudo est déjà pris » est sous le bouton, loin du champ, et le mot de passe est effacé. | `m02d-pseudo-pris.png` |
| F17 | Préproduction | Au premier chargement, une sonnette rouge s'affiche puis se change en têtes de la bande : petit saut visuel. | — |
| F18 | Ordinateur | Colonne étroite au milieu, grands vides sur les côtés ; les idées sont sous le pli comme au téléphone. | `d14-question-ordinateur.png` |
| F19 | Visiteur | Écrans « Connecte-toi » avec une icône d'alerte orange pour une situation normale. | `m01-visiteur-profil.png` |

## Ce qui manque par rapport à l'aperçu « The Jungles 2026 »
Captures de l'aperçu : `reference/ref-01-intro.png`, `reference/ref-02-premiere-question.png`, `reference/ref-03-question.png`.
1. Extraits musicaux : bouton lecture sur chaque son, barre « en cours de lecture ».
2. Idées visibles dès l'arrivée sur la question : podium 1-2-3 compact, recherche, puis 3 cartes par ligne.
3. Couverture générée (titre en grand sur un dégradé) quand il n'y a pas d'affiche, au lieu d'une initiale.
4. Fond d'ambiance flouté avec l'affiche choisie derrière la question.
5. Écran d'entrée fort : trophée, « Oscars » barré, « The Jungles 2e édition · 2026 ».
6. Transition entre thèmes (« Catégorie 2 sur 10 », nombre de questions).
7. Ordre de préférence dans ses propositions (podium, glisser pour réordonner).
8. Fin « Merci Gobelin », compte des questions sans réponse avec un bouton pour y aller, récap avec mini-affiches.
9. Cérémonie : 3e, 2e, 1er révélés sur la même diapo, confettis sur le gagnant, barres de résultats, mur de photos des moments, nuage de mots pour « En un mot ».
10. « L'an dernier : » écrit en toutes lettres.

## Pistes, par ordre d'effet
1. Question à œuvres : cloche réduite en bandeau (ou à côté sur ordinateur), idées au-dessus du pli, 3 par ligne (B1, F18).
2. Couvertures générées en attendant les affiches, puis TMDB (B2, F6, F8).
3. Cérémonie resserrée : une diapo par catégorie avec révélation 3-2-1 animée, affiche, points, confettis ; réponses personnelles regroupées (B3, B4, F9, F10).
4. Dates de chaque étape réglées par l'admin et affichées partout, lien Discord pour la cérémonie (G3, G4).
5. Écran de fin et retour arrière du téléphone (G1, G5).
6. Petites corrections rapides : connexion (G2), « Enregistré » (G6), bouton d'inscription (G9), onglet Awards (G11), F3, F5, F12, F14, F15, F16.
