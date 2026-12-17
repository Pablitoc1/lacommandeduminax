import "server-only";
import { compte } from "../../db/schema";
import { figurineDuCompte } from "@/lib/figurines";
import { prenomsBande } from "./bande";

/** Dans une requête sur `compte` : `...colonnesFigurine`, puis `avecFigurine` sur chaque ligne. */
export const colonnesFigurine = { figurineAttribuee: compte.figurine, identifiantFigurine: compte.identifiant };

type AvecColonnes = { figurineAttribuee: string | null; identifiantFigurine: string | null };

/** Remplace les colonnes lues par `figurine` : la figurine du compte (`src/lib/figurines.ts`). */
export function avecFigurine<T extends AvecColonnes>(l: T): Omit<T, keyof AvecColonnes> & { figurine: string } {
  const { figurineAttribuee, identifiantFigurine, ...reste } = l;
  return { ...reste, figurine: figurineDuCompte(prenomsBande(), figurineAttribuee, identifiantFigurine) };
}
