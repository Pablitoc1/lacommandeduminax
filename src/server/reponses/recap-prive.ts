import "server-only";
import { and, eq } from "drizzle-orm";
import type { Id } from "@/lib/types";
import { membre, question, recapPrive, reponseSecrete } from "../../../db/schema";
import { chiffrer, cleRangement, dechiffrer, type ClesEdition } from "../chiffrement";
import { db } from "../db";
import type { Stockee } from "./service";

/**
 * Copie privée des réponses secrètes de chacun (mot, mood, paris…), pour son récap « Mon année » :
 * faite à la fin du vote, juste avant que les réponses secrètes soient effacées (décision du PO du 17/12).
 * Les votes des catégories ne sont jamais copiés. Le contenu est chiffré et lié au compte.
 */

type Transaction = Parameters<Parameters<ReturnType<typeof db>["transaction"]>[0]>[0];
type LigneQuestion = typeof question.$inferSelect;
type LigneSecrete = typeof reponseSecrete.$inferSelect;
type Copie = Record<Id, Stockee>;

const lien = (compteId: Id) => `recap:${compteId}`;

export async function garderRecapsPrives(tx: Transaction, e: { id: Id; groupeId: Id }, cles: ClesEdition, questions: LigneQuestion[], secretes: LigneSecrete[]) {
  const reponses = questions.filter((q) => q.secrete && q.type !== "categorie");
  if (!reponses.length || !secretes.length) return;
  const parCle = new Map(secretes.map((l) => [l.cle, l]));
  const comptes = await tx.select({ id: membre.compteId }).from(membre).where(eq(membre.groupeId, e.groupeId));
  for (const { id: compteId } of comptes) {
    const copie: Copie = {};
    for (const q of reponses) {
      const cle = cleRangement(cles, compteId, q.id);
      const ligne = parCle.get(cle);
      if (!ligne) continue;
      const v = dechiffrer<Stockee>(cles, cle, ligne.valeurChiffree);
      if (v.type !== "vote") copie[q.id] = v;
    }
    if (!Object.keys(copie).length) continue;
    const contenuChiffre = chiffrer(cles, lien(compteId), copie);
    await tx
      .insert(recapPrive)
      .values({ editionId: e.id, compteId, contenuChiffre })
      .onConflictDoUpdate({ target: [recapPrive.editionId, recapPrive.compteId], set: { contenuChiffre } });
  }
}

/** Ma copie, ou rien. */
export async function lireRecapPrive(cles: ClesEdition, editionId: Id, compteId: Id): Promise<Copie> {
  const [ligne] = await db()
    .select()
    .from(recapPrive)
    .where(and(eq(recapPrive.editionId, editionId), eq(recapPrive.compteId, compteId)));
  return ligne ? dechiffrer<Copie>(cles, lien(compteId), ligne.contenuChiffre) : {};
}
