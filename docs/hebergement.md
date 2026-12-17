# Hébergement · La Commande du Minax

*Agent mise-en-ligne · 16/12/2026. Le détail du setup et les questions ouvertes sont dans `deploy/PLAN-MISE-EN-LIGNE.md`.*

## Le choix du PO : OVHcloud VPS-1 (gamme 2027)
Choisi le 16/12/2026 (voir `docs/decisions/validees/2026-12-16-hebergement-ovhcloud-vps1-erith.md`). **Localisation finale : Erith (Royaume-Uni)**, voir la fin de ce fichier. Options comparées au départ :

| Option | Puissance | Prix | Verdict |
|---|---|---|---|
| **OVHcloud VPS-1** (France demandée, Erith obtenu) | 2 cœurs, 4 Go, 40 Go NVMe | 5,39 € TTC/mois sans engagement, 4,57 € TTC/mois avec 12 mois | **Retenu** : européen, le moins cher pour cette puissance, domaine au même endroit |
| Infomaniak VPS Lite (Suisse) | 1 cœur, 2 Go | — | Écarté : un peu juste |
| Hetzner CX23 (Allemagne) | — | — | Écarté : indisponible à la commande en décembre 2026 |

## Ce qu'on a vérifié sur l'offre (16/12/2026)
- Réseau : 500 Mbit/s, trafic illimité, IPv4 + IPv6, anti-DDoS inclus, disponibilité garantie 99,9 %.
- **Sauvegarde incluse : hebdomadaire** (et non quotidienne). Option Premium quotidienne sur 7 jours : +1,32 € TTC/mois. Nous faisons nos propres sauvegardes de nuit, avec une copie hors du serveur.
- Assez puissant pour la production + la préproduction + PostgreSQL + Caddy sur la même machine, pour 5 à 30 amis. Évolution possible vers le VPS-2 (8,65 € TTC/mois).
- Localisation à choisir à la commande : finalement Erith (Royaume-Uni), la France étant en rupture.

## Partir ailleurs, si un jour il le faut
Tout tourne dans des conteneurs Docker décrits dans `deploy/`. Pour déménager (autre hébergeur ou serveur maison du PO) : préparer le nouveau serveur avec le même script, restaurer la dernière sauvegarde (`deploy/RESTAURER.md`, à venir), puis changer les adresses dans la zone DNS. Le domaine peut aussi être transféré chez un autre registraire.

Sources : [page VPS d'OVHcloud](https://www.ovhcloud.com/fr/vps/), [baromètre Uplink Tech](https://uplinktech.io/barometre-prix-vps) (prix sans engagement, à confirmer à la commande).

## Mise à jour du 16/12/2026 : VPS-1 indisponible
À la commande, le PO a trouvé le VPS-1 indisponible partout, et le VPS-2 sans localisation en Europe. Options proposées le jour même (prix relevés le 16/12, sans engagement) :

| Option | Puissance | Prix TTC/mois | Pour | Contre |
|---|---|---|---|---|
| **OVHcloud Public Cloud d2-4** (recommandé à ce moment-là) (France : Gravelines ou Strasbourg) | 2 cœurs, 4 Go, 50 Go | ~16 € (11,44 € HT + IPv4 ~1,97 € HT) | Même compte et même entreprise que le domaine ; facturé à l'heure ; retour au VPS-1 possible plus tard | Trois fois le prix du VPS-1 ; pas de sauvegarde incluse (nos sauvegardes suffisent) |
| Ikoula VPS 2 vCPU / 4 Go (France) | 2 cœurs, 4 Go, 25 Go | ~8 € (6,69 € HT) | Moins cher, en France | Nouvel hébergeur et nouveau compte ; conditions d'engagement non vérifiées |
| Attendre le retour du VPS-1 | 2 cœurs, 4 Go, 40 Go | 5,39 € | Le moins cher | Délai inconnu ; le serveur n'est pas urgent tant que le site n'est pas construit |
| Hetzner CPX22 (Allemagne / Finlande) | 2 cœurs, 4 Go, 80 Go | ~24 € | Disponible | Cher ; les petits modèles (CX23, CAX11) sont épuisés |

Sources : [prix Public Cloud OVHcloud](https://www.ovhcloud.com/fr/public-cloud/prices/), [baromètre Uplink Tech](https://uplinktech.io/barometre-prix-vps), [stocks Hetzner](https://www.bitdoze.com/hetzner-cloud-cost-optimized-plans/). Quel que soit le choix, le domaine reste chez OVHcloud : seules les lignes de la zone DNS changent.

## Choix final du 16/12/2026 : VPS-1 à Erith (Royaume-Uni)
Le PO a trouvé un VPS-1 disponible dans le centre de données OVHcloud d'Erith, près de Londres : 4,49 € HT (5,39 € TTC) par mois, sans engagement, Debian 13.
- **Données au Royaume-Uni** (hors UE) : le pays bénéficie d'une décision d'adéquation de l'UE (protection des données jugée équivalente au RGPD). Acceptable pour ce site.
- **Temps de réponse** depuis la France : environ 10 ms de plus qu'un serveur en France, imperceptible.
- **Copie de sauvegarde hors serveur** : en France (Object Storage OVHcloud, sous réserve de validation par le PO), donc dans un autre centre de données et un autre pays.
