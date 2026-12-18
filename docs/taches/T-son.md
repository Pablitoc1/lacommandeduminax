---
responsable: claude (dev-front, testeur)
statut: fini
dépend de: —
branche: claude/project-thread-tu82rr
pr: à venir
---
# Musique, effets sonores et réglage du son

Demande du PO (18/12) : « une petite musique d'ambiance, des petits effets sonores, dans les jeux et sur le site, et un panneau de configuration audio toujours accessible pour les enlever ».

## Ce qui est fait
- **Tout est fabriqué dans le navigateur** (Web Audio) : aucun fichier son, aucun service extérieur, 0 Ko de plus à télécharger hors un peu de code. Moteur : `src/components/son/`.
- **Musique d'ambiance** jouée en direct, jamais tout à fait la même (`musique.ts`) : « le comptoir » pour le site (lo-fi feutré, piano électrique), « le jeu » pour Jeux, Balance, Tierlist, Contrat (plus vive, marimba), « les Jungles » pour les awards et l'historique (jazz de salon, la cloche toutes les quatre mesures). Fondu d'une ambiance à l'autre. Pas de musique sur la cérémonie ni les récaps (ils ont leurs sons). La musique se fait toute petite pendant un extrait musical ou une vidéo.
- **Effets** (`effets.ts`) : bouton rouge = la sonnette du comptoir, autres boutons = un petit tic, erreur = deux notes graves ; Jungles : la cloche qui se pose sur l'assiette, un choix posé ; Balance : arrivée d'un joueur, carte tirée, indice, tête posée, révélation, gagnant, tic des 5 dernières secondes ; Tierlist : carte rangée ; Contrat : coup de tampon ; cérémonie : ses sons passent par le même moteur (le réglage « Effets » s'y applique).
- **Réglage toujours à portée** : bouton « Son » (haut-parleur) en haut du site pour tout le monde, et dans le coin des jeux en plein écran (Balance, Tierlist). Feuille « Son » : Musique et Effets, chacun allumé ou coupé et son volume. Gardé sur l'appareil, comme l'apparence. L'icône passe en haut-parleur barré quand tout est coupé.
- Le son ne démarre qu'au premier toucher (règle des navigateurs). Onglet caché : pause. Sur iPhone, le son est « d'ambiance » : il ne coupe pas Spotify ou Discord et respecte le bouton silencieux.
- Corrigé au passage : l'écran « Rejoindre » d'un salon de La balance (sans compte) était cassé (bouton Rejoindre hors de l'écran au téléphone).

## Une musique par jeu (18/12, 16 h 40)
Le PO : « il faut une musique par jeu ». L'ambiance « jeu » commune est remplacée par une musique propre à chaque jeu (`PARTITIONS` dans `src/components/son/musique.ts`, adresses dans `ambiances.ts`) : Contrat (polar en mineur, contrebasse pincée, vibraphone), Balance (jeu télé, marimba), Tierlist (hip-hop à la craie), La file (bossa de salle d'attente), La course du rat (petite console, arpèges ; baisse en pause et à la fin). Un salon `/jouer/CODE` impose la sienne (`useAmbiance`), car La balance et La file partagent l'adresse. La page Jeux garde le comptoir. Le PO (16 h 01) : « une très bonne base », mais encore trop fort : tout baissé à nouveau (musique -6 dB, effets -5 dB, vers -41 dB en moyenne). Le nain et les 5 questions a la sienne (taverne de nains, gigue en mineur), prête dans le moteur : `useAmbiance("nain")` le jour où le jeu est construit. Règle du PO : chaque nouveau jeu a sa petite musique dans son thème, écoutée sur la planche avant le site.

## Choix par défaut
- Musique et effets **allumés** par défaut, musique à 50 %, effets à 70 %.
- Volumes calés à la mesure : musique vers -35 dB en moyenne, effets courts.
- 18/12, 10 h 21, le PO à l'écoute : « les musiques et effets sont super mais je pense qu'il faut baisser le son par défaut il est trop fort et on ajoutera des effets et sons plus tard ». Baissé pour tout le monde (musique -8 dB, effets -6 dB), y compris pour ceux qui avaient déjà réglé leur volume.

## Écouter
Planche d'écoute (artifact « Les sons du site », https://claude.ai/artifact/EQwQJWsmzWK3p6eBe4rSVY) : les trois ambiances et tous les effets, avec les volumes.

## Tests
`tests/unitaires/son.test.ts` (ambiance par page, réglages, sons du salon), `tests/navigateur/son.spec.ts` (rien avant un geste, musique qui démarre puis s'arrête pour de bon, réglage gardé, bouton dans un jeu plein écran).
