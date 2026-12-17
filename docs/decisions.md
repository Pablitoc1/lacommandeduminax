# Décisions du projet (figé le 16/12/2026)

> Ce registre unique n'est plus mis à jour. Les décisions sont désormais dans `docs/decisions/` (un fichier par décision). Deux entrées ci-dessous ont été corrigées le 16/12 : le serveur est à Erith (Royaume-Uni) et la sauvegarde incluse est hebdomadaire.

Une entrée par décision qui structure le projet. Format :

```
## AAAA-MM-JJ · <titre court>
- Décision : …
- Pourquoi : …
- Alternatives écartées : …
- Décidé par : <agent> (validé par le PO : oui/non)
```

---

## 2026-12-16 · Nom : La Commande du Minax
- Décision : la plateforme s'appelle « La Commande du Minax », une blague interne du groupe d'amis.
- Décidé par : le PO

## 2026-12-16 · Hébergement : OVHcloud VPS-1
- Décision : OVHcloud VPS-1, gamme 2027 (dès 3,81 € HT/mois : 2 vCores, 4 Go de RAM, 40 Go NVMe, sauvegarde hebdomadaire incluse, trafic illimité). Domaines achetés chez OVHcloud.
- Pourquoi : hébergeur européen (serveur finalement à Erith, Royaume-Uni), le moins cher pour cette puissance, sauvegarde incluse, domaine et serveur au même endroit.
- Alternatives écartées :
  - Infomaniak VPS Lite : 1 cœur et 2 Go de RAM, un peu juste ;
  - Hetzner CX23 : offre indisponible à la commande en décembre 2026.
- Décidé par : le PO

## 2026-12-16 · Domaines : à finaliser
- Souhait du PO : une adresse principale en `.com`, et les autres adresses qui redirigent dessus.
- Problème : `minax.com` est enregistré depuis 1998 chez GoDaddy et son enregistrement est renouvelé jusqu'en février 2027. On ne pourra l'avoir que si son propriétaire accepte de le vendre.
- Libres au 16/12/2026, d'après les registres : `lacommandeduminax.com`, `lacommandeduminax.fr`, `commandeduminax.com`, `commandeduminax.fr`, `minax.fr`, `leminax.com`, `lesminax.com`, `chezminax.com`, `minaxclub.com`.
- À faire : l'agent mise-en-ligne présente ces options au PO, qui choisit et achète. Si `minax.com` reste son premier choix, on cherche d'abord s'il est à vendre et à quel prix.

## 2026-12-16 · Date de la cérémonie
- Décision : pas de date fixe, on livre quand c'est prêt. La qualité passe avant la vitesse.
- Décidé par : le PO

## 2026-12-16 · Organisation de l'équipe et validation
- Décision : équipe de 8 rôles (voir CLAUDE.md) ; le PO valide uniquement avant chaque mise en production.
- Pourquoi : aller vite en parallèle, tout en gardant la main sur ce que voient les amis.
- Décidé par : le PO

## 2026-12-16 · Cadrage des Awards 2026 : organisation du travail en parallèle
- Décision : voir `docs/cadrage/awards-2026.md` (sections 3 et 7). En résumé :
  - le style visuel est commun à tout le site, dans `docs/design/style.md` ;
  - pendant le travail en parallèle, chaque rôle écrit ses décisions dans une section « Décisions proposées » de son propre fichier ; le chef de projet les recopie ici après arbitrage ;
  - les besoins d'hébergement de l'architecte vont dans `docs/architecture/awards-2026.md`, pas dans `docs/hebergement.md` ;
  - le socle technique (projet Next.js) est initialisé par le chef de projet pendant la découverte ;
  - groupe, membres, invitations et comptes forment une brique indépendante des Awards ; le modèle permet plusieurs éditions par groupe.
- Pourquoi : laisser le chercheur, le designer, l'architecte et la mise en ligne avancer en même temps sans modifier les mêmes fichiers.
- Alternatives écartées : un style par fonctionnalité (incohérent) ; tout le monde écrit directement dans ce fichier (conflits Git à chaque fusion).
- Décidé par : chef de projet (validé par le PO : non, organisation interne)
