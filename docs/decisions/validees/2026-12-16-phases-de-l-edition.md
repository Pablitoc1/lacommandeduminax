---
statut: validée
date: 2026-12-16
obtenue par: claude
validée par le PO: oui (message du 16/12, 13 h 14)
remplace: a-trancher/2026-12-16-questionnaire-unique.md
---
# L'édition avance par phases : propositions, nominations, vote, cérémonie

Décision : Pas de questionnaire unique. L'édition suit des étapes : d'abord les propositions, puis les nominations, puis le vote parmi les nommés, puis la cérémonie. La cérémonie, c'est le PO seul qui la lance, pour faire le show de présentation sur Discord.

Mots du PO : « je veux que tu me montres la partie proposition qui va être la première étape d'abord puis la partie vote qui arrivera après la phase de nomination puis la cérémonie c'est seulement moi qui la lance pour faire le show de présentation sur discord ».

Effet sur le site (contrat `src/lib/types.ts`) :
- Phases : `preparation` (invisible), `propositions`, `nominations`, `vote`, `ceremonie`, `publiee`. On avance seulement.
- Seul l'administrateur du site (le PO) change de phase et lance la cérémonie.
- Propositions visibles des autres (décision « nominations visibles ») ; vote secret et modifiable jusqu'à la fin du vote.
- Les 5 propositions les plus choisies d'une catégorie deviennent les nommés.

Alternatives écartées : le questionnaire unique de l'archive, où les nommés sortaient directement des réponses.

Points de détail encore ouverts : `a-trancher/2026-12-16-details-des-phases.md`.
