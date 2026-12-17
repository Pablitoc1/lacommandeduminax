# Bascule vers le nouveau dépôt public

- Fait : l'ancien dépôt est renommé `lacommandeduminax-archive` et repassé en privé par le PO ; le nouveau `Pablitoc1/lacommandeduminax` (public) part d'un seul commit (01859ae) sans aucun nom, avec l'accueil (figurine qui parle), le récap 2025 complet et la création de Tierlist v2.
- À refaire ici : la mesure de vitesse ressentie (ancienne PR 89), en patch sur la nouvelle `main`.
- Réglages GitHub du nouveau dépôt, posés par le PO : variables `SERVEUR_HOTE`, `SERVEUR_CLE_HOTE`, secret `SSH_PREPROD` (nouvelle clé : `deploy/serveur/nouvelle-cle-preprod.sh`).
- Pour reprendre : aucune copie de l'ancien dépôt ne doit pousser ici (son « origin » pointe sur le nouveau nom). Commits signés `Claude <noreply@anthropic.com>`.
