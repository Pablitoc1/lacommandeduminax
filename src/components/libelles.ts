import type { CalendrierDTO, CandidatDTO, ImageRef, MembreDTO, Phase, QuestionDTO, Valeur } from "@/lib/types";
import { imageFigurine } from "@/lib/figurines";
import { dateLisible } from "@/components/dates";

/** Textes courts partagés par les écrans. */
export const NOM_PHASE: Record<Phase, string> = {
  preparation: "En préparation",
  propositions: "Propositions",
  nominations: "Nominations",
  vote: "Vote",
  ceremonie: "Cérémonie",
  publiee: "Gagnants",
};

/** Ce qu'il y a à faire, en une ligne, selon l'étape. */
export const CONSIGNE_PHASE: Record<Phase, string> = {
  preparation: "L'édition se prépare.",
  propositions: "Propose tes candidats et réponds aux questions.",
  nominations: "Les nommés sont connus. Le vote ouvre bientôt.",
  vote: "Vote parmi les nommés.",
  ceremonie: "Les votes sont clos. Rendez-vous pour la cérémonie.",
  publiee: "Les gagnants sont en ligne.",
};

/** La consigne de l'étape, avec la date prévue quand l'admin l'a fixée. */
export function consigneDatee(phase: Phase, { dates }: CalendrierDTO): string {
  const d = (iso: string | undefined) => (iso ? dateLisible(iso) : null);
  const ouverture = d(dates.propositions);
  const finPropositions = d(dates.nominations);
  const vote = d(dates.vote);
  const ceremonie = d(dates.ceremonie);
  switch (phase) {
    case "preparation":
      return ouverture ? `Les propositions ouvrent le ${ouverture}.` : "Les propositions ouvrent bientôt.";
    case "propositions":
      return finPropositions ? `Propose tes candidats jusqu'au ${finPropositions}.` : CONSIGNE_PHASE.propositions;
    case "nominations":
      return vote ? `Les nommés sont connus. Le vote ouvre le ${vote}.` : CONSIGNE_PHASE.nominations;
    case "vote":
      return ceremonie ? `Vote parmi les nommés jusqu'au ${ceremonie}.` : CONSIGNE_PHASE.vote;
    case "ceremonie":
      return ceremonie ? `Les votes sont clos. Cérémonie le ${ceremonie}.` : CONSIGNE_PHASE.ceremonie;
    case "publiee":
      return CONSIGNE_PHASE.publiee;
  }
}

export function nomCandidat(c: CandidatDTO): string {
  return c.genre === "membre" ? c.membre.nomAffiche : c.oeuvre.titre;
}

export function detailCandidat(c: CandidatDTO): string | null {
  if (c.genre === "membre") return null;
  const parties = [c.oeuvre.sousTitre, c.oeuvre.annee].filter(Boolean);
  return parties.length ? parties.join(" · ") : null;
}

export const NOM_POINTS = ["1er", "2e", "3e", "4e", "5e"];

/** Résumé d'une réponse pour le récap. */
export function resumeValeur(v: Valeur, participants: MembreDTO[]): string {
  switch (v.type) {
    case "oeuvre":
      return v.candidats.map(nomCandidat).join(", ");
    case "note":
      return `${v.note} / 10`;
    case "mot":
      return v.texte;
    case "choix":
      return v.option;
    case "choix_multiple":
      return v.options.join(", ");
    case "membre": {
      const m = participants.find((p) => p.compteId === v.compteId);
      return [m?.nomAffiche ?? "Un membre", v.texte].filter(Boolean).join(" : ");
    }
    case "moment":
      return [v.texte, v.media ? (v.media.type === "video" ? "Vidéo" : "Photo") : null].filter(Boolean).join(" · ");
  }
}

/** Le texte d'une réponse à côté de sa photo ou vidéo (déjà affichée) : sans « Photo » ni « Vidéo ». */
export function texteReponse(v: Valeur): string {
  if (v.type === "moment") return v.texte ?? "";
  return resumeValeur(v, []);
}

/** La question est-elle une catégorie (award en trois temps) ? */
export function estCategorie(q: QuestionDTO): boolean {
  return q.type === "categorie";
}

/** L'image d'un candidat : le portrait de la figurine d'un membre, l'affiche d'une œuvre (ou null). */
export function imageCandidat(c: CandidatDTO): ImageRef | null {
  return c.genre === "membre" ? imageFigurine(c.membre.figurine) : c.oeuvre.affiche;
}

/** La classe à ajouter à l'image d'un candidat : un portrait de figurine se pose sur son disque. */
export const classeImage = (c: CandidatDTO) => (c.genre === "membre" ? " portrait-figurine" : "");
