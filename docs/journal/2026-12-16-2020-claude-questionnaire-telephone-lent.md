# 16/12 20h20 · Claude (testeur) · questionnaire sur téléphone lent

## Fait
- Vérifié le risque « tapé avant la fin du chargement » sur le questionnaire ouvert directement par son adresse (`/jungles?q=…`), code de la page retardé de 1,5 s.
- Deux bugs confirmés sur l'ancien code :
  - Mot, Moment et le « pourquoi » d'un Membre : le texte reste affiché mais n'est jamais enregistré.
  - Recherche d'une œuvre : le texte tapé s'efface.
- Correction : `src/components/ui/useSaisieRattrapee.ts` reprend, au premier rendu côté navigateur, ce qui est déjà dans le champ. Branché dans `ChampsSimples.tsx` (mot, moment, pourquoi) et `ChoixCandidats.tsx` (recherche).
- Test : `tests/navigateur/questionnaire.spec.ts`. Un compte administrateur ouvre l'édition 2026 aux propositions si besoin, puis on vérifie que le texte reste affiché, part au serveur et revient après rechargement.
- Vérifications : `CLE_REPONSES` de test ajoutée au job navigateur (base jetable, ne protège rien).

## Fichiers
`src/components/ui/useSaisieRattrapee.ts`, `src/components/jungles/champs/ChampsSimples.tsx`, `src/components/jungles/champs/ChoixCandidats.tsx`, `tests/navigateur/questionnaire.spec.ts`, `.github/workflows/verifier.yml`.

## Pour reprendre
En local, charger `.env.local` dans le shell avant `npx playwright test` (le serveur autonome ne le lit pas). Suite complète : 35 réussis, 1 ignoré.

## Correctif du test (même PR)
Sur une base neuve (comme sur GitHub), le test regardait le bouton « Ouvrir les propositions » avant que la page d'admin soit affichée et prête. Il attend maintenant le titre de l'édition et la fin du chargement. Vérifié sur une base vide : 35 réussis.

## Installations qui se figent (même PR)
Les étapes qui téléchargent (navigateur, bibliothèques du navigateur, ffmpeg) ont maintenant 4 minutes au plus par essai et 3 essais, au lieu de pouvoir rester figées plus de 10 minutes.

## La préproduction n'attend plus Safari (même PR)
Constaté à 20h30 : la mise en ligne du logo (PR 46) restait bloquée derrière les tests Safari figés, car `preprod.yml` attendait toutes les vérifications, Safari compris. Maintenant `preprod.yml` appelle `verifier.yml` deux fois en parallèle : sans Safari (attendu avant la mise en ligne) et Safari seul (signale, n'est pas attendu). Sur une PR, rien ne change : les cinq vérifications tournent, avec les mêmes noms.
