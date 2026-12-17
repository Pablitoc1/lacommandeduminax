"use server";

import type { Id, PropositionsDTO, Resultat } from "@/lib/types";
import { propositions } from "@/server/lecture/edition";

/** Pour l'écran d'une question : les succès et ce que les autres ont déjà proposé, chargés à la demande. */
export async function chargerPropositions(questionId: Id): Promise<Resultat<PropositionsDTO>> {
  return propositions(questionId);
}
