# Un pseudo tapé trop tôt était effacé

Qui : Claude (interface). Suite de l'alerte sur main 9bf00b3.

La cause du blocage de l'inscription : le pseudo était gardé dans un état React. Tapé avant que le code de la page soit prêt, il était effacé, et « Créer mon compte » n'envoyait rien. Reproduit sur Mac en retardant le code d'une seconde et demie (Chromium et WebKit). Le logo n'y était pour rien : sans lui, 21 inscriptions sur 30 bloquaient aussi dans le test en boucle sur GitHub.

Fait : le pseudo est lu dans la page au moment d'envoyer. Un test retarde le code et vérifie que le pseudo reste.

Fichiers : src/components/comptes/FormulaireInscription.tsx, src/components/ui/Champ.tsx, tests/navigateur/compte.spec.ts.

À savoir : pour un champ présent dès l'arrivée sur une page, préférer `ref` ou `FormData` à `value` + `useState`. Les champs du questionnaire (`src/components/jungles/champs/`) gardent un état ; à vérifier quand on ouvre une question directement par son adresse.
