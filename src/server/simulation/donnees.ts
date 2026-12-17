/**
 * Données simulées de The Jungles. Les questions et les résultats 2025 viennent des mêmes fichiers
 * d'édition que la vraie base (`db/editions/`) ; seuls les comptes et les réponses sont inventés.
 */
import type { SourceQuestion, TypeOeuvre, TypeQuestion } from "@/lib/types";
import fichier2025 from "../../../db/editions/2025-the-jungles.json";
import fichier2026 from "../../../db/editions/2026-the-jungles.json";
import { formatEdition } from "../../../db/editions/format";
import { avecPrenoms } from "@/lib/bande";

const edition2025 = formatEdition.parse(fichier2025);
const edition2026 = formatEdition.parse(fichier2026);

export type DefinitionQuestion = {
  code: string;
  theme: string;
  titre: string;
  aide: string | null;
  type: TypeQuestion;
  source: SourceQuestion | null;
  etape: "propositions" | "vote";
  maxChoix: number;
  maxVote: number;
  options: string[] | null;
  secrete: boolean;
};

export type CompteSimule = { id: string; identifiant: string; nomAffiche: string; adminSite: boolean };

/** La bande de l'archive (pseudos des rôles des figurines). Nain est l'administrateur du site. */
export const COMPTES: CompteSimule[] = [
  { id: "c-nain", identifiant: "nain", nomAffiche: "Nain", adminSite: true },
  { id: "c-gorille", identifiant: "gorille", nomAffiche: "Gorille", adminSite: false },
  { id: "c-randonneur", identifiant: "randonneur", nomAffiche: "Randonneur", adminSite: false },
  { id: "c-coureur", identifiant: "coureur", nomAffiche: "Coureur", adminSite: false },
  { id: "c-chat", identifiant: "chat", nomAffiche: "Chat", adminSite: false },
  { id: "c-parrain", identifiant: "parrain", nomAffiche: "Parrain", adminSite: false },
];

type O = [titre: string, sousTitre: string | null, annee: string | null];

export const QUESTIONS_2026: DefinitionQuestion[] = edition2026.themes.flatMap((t) =>
  t.questions.map((q) => ({
    code: q.code,
    theme: t.nom,
    titre: q.titre,
    aide: q.aide,
    type: q.type,
    source: q.source,
    etape: q.etape,
    maxChoix: q.maxChoix,
    maxVote: q.maxVote,
    options: q.options?.map((o) => avecPrenoms({}, o)) ?? null,
    secrete: q.secrete,
  })),
);

/** Les plus gros succès proposés pour chaque question. */
export const SUCCES: Record<string, { type: TypeOeuvre; oeuvres: O[] }> = Object.fromEntries(
  edition2026.themes
    .flatMap((t) => t.questions)
    .filter((q) => q.suggestions.length)
    .map((q) => [
      q.code,
      { type: q.suggestions[0].type, oeuvres: q.suggestions.map((x) => [x.titre, x.sousTitre, x.annee] as O) },
    ]),
);

const { pred, ...resultats2025 } = edition2025.resultats ?? {};
// La simulation ne connaît pas les prénoms de la bande : « {gobelin} » devient « Gobelin » (`src/lib/bande.ts`).
const textes = (l: string[]) => l.map((x) => avecPrenoms({}, x));
export const RESULTATS_2025: Record<string, string[]> = Object.fromEntries(Object.entries(resultats2025).map(([k, v]) => [k, textes(v)]));
export const PREDICTIONS_2025: string[] = textes(pred ?? []);

/** Mots et textes d'exemple pour les réponses simulées des autres. */
export const MOTS = ["Transition", "Résilience", "Chargé", "Calme", "Renouveau", "Grind"];
export const PREDICTIONS = ["GTA VI repoussé", "Un album surprise de PLK", "Le Maroc en finale", "Une saison 2 de trop"];
export const MOMENTS = ["Le voyage à Marrakech", "La finale au bar", "Le concert de Gazo", "Le premier appart"];

