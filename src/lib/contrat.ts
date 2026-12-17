/**
 * Le contrat : ce que le serveur envoie aux écrans (brief docs/briefs/contrat.md).
 * Rien ici ne révèle un contrat en cours à quelqu'un d'autre que son tueur : le serveur trie avant d'envoyer.
 */
import type { Id, MediaRef } from "./types";

export type SorteContrat = "site" | "vraie_vie";
export type EtatContrat = "propose" | "en_cours" | "preuve" | "vote" | "rempli" | "rate" | "annule";

/** Choix par défaut du brief (le PO peut les changer d'un mot). */
export const JOURS_POUR_REMPLIR = 7;
export const HEURES_POUR_REPONDRE = 24;
export const HEURES_DE_VOTE = 24;
export const JOURS_DE_TAMPON = 7;

export const LONGUEUR_MISSION = { min: 10, max: 160 } as const;
export const LONGUEUR_PREUVE = 200;
export const LONGUEUR_MOT = { min: 3, max: 30 } as const;

export type PersonneContrat = { id: Id; nom: string; figurine: string };

/** Mon contrat, tel que je le lis (moi seul). */
export type MonContratDTO = {
  id: Id;
  etat: EtatContrat;
  sorte: SorteContrat;
  /** Déjà rédigée pour moi : « Fais-lui dire… ». */
  mission: string;
  cible: PersonneContrat;
  /** Fin des 7 jours (après acceptation). */
  echeance: string | null;
  /** Vraie vie : la cible a jusqu'à cette heure pour avouer ou nier. */
  reponseAvant: string | null;
  voteFinLe: string | null;
  /** Le contrat d'avant a été refusé par sa cible. */
  remplace: boolean;
  resoluLe: string | null;
};

/** Un contrat de la vraie vie que la bande tranche, ou que la cible doit reconnaître. */
export type AffaireDTO = {
  id: Id;
  mission: string;
  tueur: PersonneContrat | null;
  cible: PersonneContrat;
  preuveTexte: string | null;
  preuve: MediaRef | null;
  /** Cible : avant cette heure, elle répond ; ensuite, la bande vote. */
  reponseAvant: string | null;
  voteFinLe: string | null;
  /** Mon vote, s'il y en a un. */
  monVote: boolean | null;
  votes: { valide: number; pasValide: number };
};

/** Ce qui m'est arrivé en tant que cible : eu (le tueur révélé) ou raté (sans savoir qui). */
export type SurMoiDTO = { id: Id; etat: "rempli" | "rate"; mission: string; tueur: PersonneContrat | null; le: string };

export type FilDTO = { id: Id; tueur: PersonneContrat; cible: PersonneContrat; mission: string; le: string; aveu: boolean };

export type TableauDTO = { tueurs: { personne: PersonneContrat; n: number }[]; cibles: { personne: PersonneContrat; n: number }[] };

export type PageContratDTO = {
  moi: PersonneContrat;
  admin: boolean;
  /** Mon contrat ouvert, ou le dernier terminé (pour voir « Rempli » ou « Raté »). */
  contrat: MonContratDTO | null;
  /** Les contrats sur moi qui attendent ma réponse. */
  aReconnaitre: AffaireDTO[];
  /** Les votes ouverts où j'ai mon mot à dire (ni tueur ni cible). */
  aTrancher: AffaireDTO[];
  surMoi: SurMoiDTO[];
  fil: FilDTO[];
  tableau: TableauDTO;
  /** Membres qui portent le tampon « Contrat rempli ». */
  tamponnes: Id[];
  nbMissions: number;
};

/** Ce que montre le widget de l'accueil : la chose la plus pressée d'abord. */
export type WidgetContratDTO = {
  contrat: MonContratDTO | null;
  aReconnaitre: AffaireDTO | null;
  aTrancher: AffaireDTO | null;
  eu: SurMoiDTO | null;
};

/** Écrire une mission pour la pile. */
export type NouvelleMission =
  | { sorte: "vraie_vie"; texte: string }
  | { sorte: "site"; regle: "haut" | "bas"; figurine: string }
  | { sorte: "site"; regle: "creer"; mot: string };

export type MissionPileDTO = { id: Id; texte: string; sorte: SorteContrat; depart: boolean; tirages: number };

/** Les missions de « Sur le site », rédigées pour le tueur. « {membre} » : le nom du membre. */
export const texteMissionSite = (m: Exclude<NouvelleMission, { sorte: "vraie_vie" }>) =>
  m.regle === "creer" ? `Fais-lui créer une tierlist sur « ${m.mot} ».` : m.regle === "haut" ? "Fais-lui mettre {membre} tout en haut d'une tierlist." : "Fais-lui mettre {membre} tout en bas d'une tierlist.";

/** « dans 3 jours », « dans 5 h », « dans 20 min ». */
export function dans(iso: string | null, maintenant = Date.now()): string {
  if (!iso) return "";
  const ms = new Date(iso).getTime() - maintenant;
  if (ms <= 0) return "bientôt";
  const h = ms / 3_600_000;
  if (h >= 48) return `${Math.ceil(h / 24 - 0.01)} jours`;
  if (h >= 1) return `${Math.floor(h)} h`;
  return `${Math.max(1, Math.floor(ms / 60_000))} min`;
}
