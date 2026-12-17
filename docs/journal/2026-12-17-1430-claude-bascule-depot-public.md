# Bascule vers le nouveau dépôt public

- Fait : l'ancien dépôt est renommé `lacommandeduminax-archive` et repassé en privé par le PO ; le nouveau `kawnano/lacommandeduminax` (public ; compte du PO renommé `kawnano`) part d'un seul commit (01859ae) sans aucun nom, avec l'accueil (figurine qui parle), le récap 2025 complet et la création de Tierlist v2.
- Refait ici : la mesure de vitesse ressentie (ancienne PR 89), fusionnée en #2.
- Réglages GitHub du nouveau dépôt, posés par le PO : variables `SERVEUR_HOTE`, `SERVEUR_CLE_HOTE`, secret `SSH_PREPROD` (nouvelle clé : `deploy/serveur/nouvelle-cle-preprod.sh`).
- Pour reprendre : aucune copie de l'ancien dépôt ne doit pousser ici (son « origin » pointe sur le nouveau nom). Commits signés `Claude <noreply@anthropic.com>`.
- Fusion : une fusion « squash » par l'API signe le commit du nom affiché du compte du PO (arrivé sur #2). Pour la suite : avancer `main` en avance rapide sur une branche aux commits signés `Claude`.
