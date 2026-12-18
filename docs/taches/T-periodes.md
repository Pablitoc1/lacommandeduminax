---
responsable: claude (designer, dev-front)
statut: maquette du thème de Noël à valider par le PO, code en brouillon
dépend de: la demande du PO du 18/12 (« le site change de thème global selon la période »)
branche: claude/project-thread-91stpd
---
# Le site selon la période

Le site s'habille tout seul selon la date de Paris : Noël (1er au 26 décembre), Nouvel An (27 décembre au 2 janvier), semaine avant la cérémonie (à venir, suit la date de la cérémonie de l'édition). Hors période, le comptoir de tous les jours.

Maquette du thème de Noël (captures, vidéos, planche d'écoute) : artifact « Le site à Noël » (f1c691cd-9cfa-4497-9076-8d9ed2daaca7), sources dans le dossier du projet `maquettes/noel/`.

## Comment ça marche
- `src/components/site/periode.ts` : le calendrier et le script du `<head>` qui pose `data-periode` sur `<html>` avant l'affichage. `?periode=noel` dans l'adresse force une période le temps de l'onglet, `?periode=aucune` la coupe, `?periode=auto` revient à la date.
- `src/components/site/Decor.tsx` : la guirlande (dans le haut du site) et la neige (layout des pages du site), toujours dans la page, cachées hors période. Rien dans les jeux en plein écran, la cérémonie et les récaps.
- `src/styles/periodes.css` : couleurs de la période, guirlande, neige qui tombe derrière le contenu, neige posée (affiche, cartes de jeux, menu du téléphone), bonnet (logo et tête du compte). Animations coupées en mode « mouvements réduits ».
- Musique : partition `noel` dans `src/components/son/musique.ts` (célesta, grelots, clochette, `niveau` 0,8 : -43 dB RMS contre -41 pour le comptoir), choisie par `ambiancePour` à la place du comptoir pendant Noël. Les jeux et les Jungles gardent la leur.

## Reste à faire
- Avis du PO sur la maquette, la musique, et l'interrupteur « Décor de saison » dans Réglages.
- Nouvel An et semaine de la cérémonie (maquettes, puis code).
- Tests : unitaires du calendrier, navigateur (décor visible à Noël, absent avec `?periode=aucune`, rien qui dépasse à 390 px), vitesse ressentie sur téléphone.
