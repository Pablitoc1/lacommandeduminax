---
responsable: claude (relais du front, Codex limité)
statut: fini
dépend de: T-back-contrat, T-back-comptes, T-back-reponses, T-back-fichiers
branche: claude/project-thread-kmpyct
pr: 17
---
# Écrans fonctionnels en version neutre

Demande du PO (16/12) : avancer sans attendre la DA. Écrans branchés sur le vrai contrat, style volontairement neutre, entièrement piloté par des variables (tokens CSS). La DA s'appliquera ensuite en changeant les tokens et quelques composants.

Fichiers : src/app/ (hors api/), src/components/, src/styles/, tests/navigateur/.

Fini quand : accueil et navigation ; connexion et inscription (pseudo + passkey, mot de passe en secours, lien de récupération) ; propositions et vote (une question par écran, enregistrement immédiat, reprise, thèmes et progression, passer, récap modifiable) ; palmarès et historique ; admin (phases, cérémonie, liens de récupération) ; diaporama 16:9. Aucun emoji, rendu vérifié à 390 px.

Codex reprend la main sur ces fichiers après la fusion, pour y appliquer la DA.
