import "server-only";
import type { Carte } from "@/lib/balance";

/**
 * Les cartes de départ de La balance : deux bouts par carte, écrites par l'équipe (aucun prénom).
 * Les cartes perso des joueurs sont en base (`carte_balance`).
 */
const LIGNES = `
Arrive à l'heure|Arrive demain
Repas de pauvre|Repas de roi
Aucune autorité|Le patron
Froid|Brûlant
Inutile|Indispensable
Surcoté|Sous-coté
Facile|Impossible
Calme|Chaos total
Pas cher|Hors de prix
Flippant|Rassurant
Ringard|Stylé
Sain|Mauvais pour la santé
Court|Interminable
Moche|Magnifique
Silencieux|Assourdissant
Petit|Gigantesque
Mou|Dur
Lent|Ultra rapide
Naze au foot|Dieu du foot
Bon perdant|Mauvais perdant
Talent naturel|Travail acharné
Excuse valable|Excuse bidon
Mauvaise idée|Idée de génie
Film de dimanche soir|Film du siècle
Son de soirée|Son d'enterrement
Plat léger|Plat qui tue
Odeur agréable|Odeur insupportable
Truc de gamin|Truc de vieux
Pas dangereux|Mortel
Honnête|Arnaque
Romantique|Pas romantique du tout
Poli|Malpoli
Discret|Tape-à-l'œil
Ça passe|Ça casse
Activité pour introverti|Activité pour extraverti
À faire seul|À faire à plusieurs
Sport de feignant|Sport de guerrier
Tenue de soirée|Tenue de chantier
Matin|Nuit
Pour enfants|Interdit aux moins de 18 ans
Fin heureuse|Fin tragique
Méchant raté|Méchant légendaire
Héros nul|Héros légendaire
Jeu pour se détendre|Jeu qui énerve
Pardonnable|Impardonnable
Normal|Bizarre
Simple|Compliqué
Mauvais acteur|Grand acteur
Ennuyeux|Passionnant
Rare|Partout
Tendance|Dépassé
Amateur|Professionnel
Fragile|Indestructible
Animal mignon|Animal terrifiant
Bonne réputation|Mauvaise réputation
Ancien|Moderne
Mauvais cadeau|Cadeau parfait
Superpouvoir nul|Superpouvoir incroyable
Métier tranquille|Métier épuisant
Métier mal payé|Métier qui paie
Mauvais voisin|Voisin parfait
Mauvais prof|Prof qu'on n'oublie pas
Mauvais prénom de chien|Super prénom de chien
Mauvaise pizza|Pizza parfaite
Petit-déjeuner raté|Petit-déjeuner de champion
Boisson nulle|Boisson incroyable
Dessert léger|Dessert qui écrase
Ville où vivre|Ville à fuir
Vacances ratées|Vacances de rêve
Mauvais endroit pour un date|Endroit parfait pour un date
Phrase de drague nulle|Phrase de drague efficace
Insulte gentille|Insulte qui fait mal
Rumeur crédible|Rumeur absurde
Talent inutile|Talent qui sert
Peur légitime|Peur ridicule
Bonne résolution tenue|Bonne résolution oubliée
Objet à garder|Objet à jeter
Appli indispensable|Appli inutile
Marque de luxe|Marque de supermarché
Raisonnable|Complètement fou
Culte|Oublié
Chef-d'œuvre|Navet
Trop court|Trop long
Bien doublé|Mal doublé
Série à binger|Série à abandonner
Classe|Gênant
Fruit|Légume
Mauvais pour l'écologie|Bon pour l'écologie
Bruit de la ville|Bruit de la campagne
Fait maison|Industriel
Mal rangé|Maniaque
Arrive en avance|Arrive en retard
Répond tout de suite|Répond dans trois jours
Message vocal court|Message vocal de dix minutes
Ami fiable|Ami qui lâche
Soirée calme|Soirée qui dégénère
Nuit blanche|Grosse nuit de sommeil
Se couche tôt|Se couche à l'aube
Excuse pour annuler nulle|Excuse pour annuler parfaite
Bon plan|Piège
Dépense utile|Dépense regrettée
Commande au kebab simple|Commande au kebab compliquée
Plat de la cantine|Plat de restaurant étoilé
Cuisine de célibataire|Cuisine de grand-mère
Épice douce|Épice qui brûle
Sauce indispensable|Sauce inutile
Casse-croûte de 3 h|Dîner aux chandelles
Fast-food|Gastronomique
Ce qu'on avoue|Ce qu'on garde pour soi
Secret léger|Secret lourd
Mensonge pieux|Gros mensonge
Rancune qui passe|Rancune éternelle
Dispute stupide|Dispute sérieuse
Mauvaise foi légère|Mauvaise foi absolue
Parrain gentil|Parrain impitoyable
Mission facile|Mission suicide
Bon complice|Complice qui balance
Témoin fiable|Témoin pas fiable
Crime pardonnable|Crime impardonnable
Alibi solide|Alibi en carton
Planque parfaite|Planque nulle
Plan foireux|Plan sans faille
Boss de fin facile|Boss de fin impossible
Jeu vidéo relaxant|Jeu vidéo stressant
Personnage secondaire|Personnage principal
Arc narratif raté|Arc narratif parfait
Méchant attachant|Méchant détestable
Twist prévisible|Twist inattendu
Musique douce|Musique qui défonce
Chanson triste|Chanson joyeuse
Son pour réviser|Son pour la salle
Son de voiture|Son de douche
Refrain oubliable|Refrain qui reste
Artiste surcoté|Artiste sous-coté
Concert raté|Concert de légende
Clip fauché|Clip qui a coûté une fortune
Anime pour débuter|Anime pour initiés
Opening à passer|Opening à ne jamais passer
Combat mou|Combat épique
Manga court|Manga sans fin
Livre facile|Livre difficile
Film à voir au cinéma|Film à voir sur son téléphone
Film qui fait pleurer|Film qui fait rire
Film d'horreur gentil|Film d'horreur traumatisant
Suite inutile|Suite meilleure que l'original
Remake raté|Remake réussi
Pose photo naturelle|Pose photo forcée
Photo de profil sérieuse|Photo de profil ridicule
Pseudo classe|Pseudo gênant
Story intéressante|Story inutile
Débat sur Discord utile|Débat sur Discord stérile
Micro parfait|Micro qui grésille
Partie sérieuse|Partie pour rigoler
Mauvais coéquipier|Coéquipier parfait
Ragequit compréhensible|Ragequit ridicule
Triche acceptable|Triche impardonnable
Défaite honorable|Défaite humiliante
Victoire méritée|Victoire volée
Tenue de mariage|Tenue de randonnée
Vêtement confortable|Vêtement stylé
Coupe de cheveux ratée|Coupe de cheveux parfaite
Barbe soignée|Barbe abandonnée
Odeur de vestiaire|Odeur de parfumerie
Muscle inutile|Muscle indispensable
Échauffement|Effort maximal
Randonnée tranquille|Randonnée qui tue
Animal de compagnie facile|Animal de compagnie difficile
Chat sympa|Chat diabolique
Mauvais signe|Bon signe
Malchance|Chance insolente
Superstition sérieuse|Superstition ridicule
Conseil utile|Conseil à ne pas suivre
Proverbe vrai|Proverbe faux
Question bête|Question profonde
Sujet sensible|Sujet léger
Débat facile à trancher|Débat sans fin
Avis populaire|Avis impopulaire
Take raisonnable|Take indéfendable
Pire take possible|Take de génie
Bonne nouvelle|Mauvaise nouvelle
Surprise agréable|Surprise horrible
Récompense méritée|Récompense volée
Vainqueur évident|Vainqueur surprise
Discours de remerciement court|Discours interminable
Tenue de cérémonie ratée|Tenue de cérémonie parfaite
Trophée en plastique|Trophée en or massif
Cadeau à offrir|Cadeau à revendre
Anniversaire raté|Anniversaire réussi
Fête de famille calme|Fête de famille explosive
Repas de fête léger|Repas de fête qui assomme
Mariage sobre|Mariage démesuré
Week-end reposant|Week-end épuisant
Trajet court|Trajet interminable
Voiture fiable|Voiture qui tombe en panne
Transport agréable|Transport infernal
Métro à l'heure de pointe|Métro vide
Ville propre|Ville sale
Pays chaud|Pays froid
Destination facile|Destination aventure
Hôtel miteux|Palace
Chambre en désordre|Chambre de magazine
Meuble utile|Meuble décoratif
Objet de valeur|Objet sans valeur
Invention inutile|Invention qui change tout
Technologie dépassée|Technologie du futur
Téléphone neuf|Téléphone fissuré
Batterie pleine|Batterie à 1 %
Mot de passe solide|Mot de passe nul
Wifi rapide|Wifi inexistant
Travail facile|Travail de forçat
Réunion utile|Réunion qui sert à rien
Chef sympa|Chef tyrannique
Lundi|Vendredi soir
Début du mois|Fin du mois
Salaire|Découvert
Épargnant|Dépensier
Riche discret|Riche qui se montre
Pourboire radin|Pourboire généreux
Prix juste|Prix volé
`;

export const CARTES_CLASSIQUES: readonly Carte[] = LIGNES.trim()
  .split("\n")
  .map((l) => {
    const [gauche, droite] = l.split("|");
    return { gauche: gauche.trim(), droite: droite.trim() };
  });
