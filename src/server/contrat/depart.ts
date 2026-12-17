import type { RegleContrat } from "../../../db/schema";

/**
 * La liste de départ de la pile du parrain, écrite par l'équipe (brief docs/briefs/contrat.md).
 * Ajoutée une seule fois (par son code) ; l'admin peut en retirer comme toute mission.
 * Garde-fous : rien de dangereux, d'illégal, de payant, ni d'humiliant devant des inconnus. Aucun prénom.
 * Changer un texte : nouveau code (l'ancien reste dans la base, l'admin le retire).
 */
export type MissionDepart = { code: string; texte: string } & ({ sorte: "vraie_vie"; regle?: undefined } | { sorte: "site"; regle: RegleContrat });

const vraieVie = (code: string, texte: string): MissionDepart => ({ code, texte, sorte: "vraie_vie" });
const site = (code: string, texte: string, regle: RegleContrat): MissionDepart => ({ code, texte, sorte: "site", regle });

export const MISSIONS_DEPART: readonly MissionDepart[] = [
  vraieVie("v-tour", "Fais-lui demander à quelqu'un « Est-ce que t'as une tour ? »."),
  vraieVie("v-habibi", "Fais-lui dire « Habibi » trois fois dans la même conversation."),
  vraieVie("v-anecdote", "Fais-lui raconter la même anecdote deux fois dans la même soirée."),
  vraieVie("v-mercato", "Fais-lui dire « roi du mercato » sans jamais le dire toi-même."),
  vraieVie("v-jeu", "Fais-lui changer de jeu en plein milieu d'une partie sur Discord."),
  vraieVie("v-refrain", "Fais-lui chanter un refrain en vocal sur Discord."),
  vraieVie("v-selfie", "Fais-lui prendre un selfie de groupe, toi dedans."),
  vraieVie("v-minax", "Fais-lui prononcer le mot « Minax » sans le lui souffler."),
  vraieVie("v-vocal", "Fais-lui envoyer un message vocal dans le groupe."),
  vraieVie("v-raison", "Fais-lui te dire « t'as raison » sur un sujet où vous n'êtes jamais d'accord."),
  vraieVie("v-imiter", "Fais-lui imiter un autre membre de la bande."),
  vraieVie("v-pire-son", "Fais-lui avouer le pire son qu'il ou elle a écouté cette année."),
  vraieVie("v-note", "Fais-lui donner une note sur 10 à ta tenue."),
  vraieVie("v-date", "Fais-lui proposer une date pour la prochaine soirée."),
  vraieVie("v-check", "Fais-lui faire avec toi un check que vous n'avez jamais fait."),
  vraieVie("v-repas", "Fais-lui envoyer une photo de son repas dans le groupe."),
  vraieVie("v-neanmoins", "Fais-lui placer le mot « néanmoins » dans une phrase."),
  vraieVie("v-enfance", "Fais-lui parler de son enfance pendant plus d'une minute."),
  vraieVie("v-film", "Fais-lui choisir le film de la soirée."),
  vraieVie("v-son", "Fais-lui reconnaître que ton son de l'année est meilleur que le sien."),
  vraieVie("v-take", "Fais-lui défendre son pire take de l'année, sérieusement."),
  vraieVie("v-mieux-avant", "Fais-lui dire « c'était mieux avant », sans rire."),
  vraieVie("v-star", "Fais-lui te prendre en photo comme une star."),
  vraieVie("v-compliment", "Fais-lui te faire un compliment, sans le lui demander."),
  site("s-haut", "Fais-lui mettre {membre} tout en haut d'une tierlist.", { type: "tierlist_place", figurine: "*", ligne: "haut" }),
  site("s-bas", "Fais-lui mettre {membre} tout en bas d'une tierlist.", { type: "tierlist_place", figurine: "*", ligne: "bas" }),
  site("s-parrain", "Fais-lui mettre {membre} tout en haut d'une tierlist.", { type: "tierlist_place", figurine: "parrain", ligne: "haut" }),
  site("s-kebab", "Fais-lui créer une tierlist des kebabs.", { type: "tierlist_creer", mot: "kebab" }),
  site("s-excuses", "Fais-lui créer une tierlist des excuses pour ne pas venir.", { type: "tierlist_creer", mot: "excuse" }),
  site("s-dessins", "Fais-lui créer une tierlist des dessins animés.", { type: "tierlist_creer", mot: "dessin" }),
  site("s-boissons", "Fais-lui créer une tierlist des boissons.", { type: "tierlist_creer", mot: "boisson" }),
];
