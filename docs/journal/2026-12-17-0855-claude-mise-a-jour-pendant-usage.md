# 17/12 8h55 · Claude (dev front) · Le site mis à jour pendant qu'on répond

Retour du PO (Safari, 7h43) : idées en cases grises sans fin et « Pas de connexion. Réessaie. » sur une question. Cause : la préproduction se mettait à jour (deux fusions de suite, 7h35-7h43) pendant que sa page, chargée avant, envoyait ses choix ; l'ancienne page ne parle plus au nouveau serveur. Rien n'est perdu sauf le dernier choix.

## Fait
- Un envoi qui échoue est réessayé une fois après 2 s (le serveur redémarre en quelques secondes).
- S'il échoue encore alors que le téléphone est en ligne : « Le site vient d'être mis à jour. » avec un bouton « Recharger ».
- Les idées qui ne se chargent pas : un essai de plus, puis « Les idées n'ont pas pu être chargées. Recharger. », au lieu de cases vides sans fin.

## Fichiers
`src/components/jungles/enregistrement.ts`, `Questionnaire.tsx`, `champs/ChoixCandidats.tsx`.
