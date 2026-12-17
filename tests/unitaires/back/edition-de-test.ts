/**
 * Le fichier 2026 tel qu'en production, plus deux questions que son contenu n'a plus depuis le 17/12
 * (« qui va le plus surprendre », le mood à cases) : le site sait toujours les poser, leurs règles restent testées.
 */
import { readFileSync } from "node:fs";
import { formatEdition, type FichierEdition } from "../../../db/editions/format";

export function edition2026DeTest(): FichierEdition {
  const fichier = formatEdition.parse(JSON.parse(readFileSync("db/editions/2026-the-jungles.json", "utf8")));
  const commun = { aide: null, maxVote: 0, secrete: true, etape: "propositions" as const, suggestions: [] };
  fichier.themes.push({
    nom: "Questions de test",
    questions: [
      { ...commun, code: "t-membre", titre: "Qui va le plus surprendre", type: "membre", source: "membre", maxChoix: 1, options: null },
      { ...commun, code: "t-multiple", titre: "Ton mood", type: "choix_multiple", source: null, maxChoix: 3, options: ["Chill", "Drill", "Rock"] },
    ],
  });
  return formatEdition.parse(fichier);
}
