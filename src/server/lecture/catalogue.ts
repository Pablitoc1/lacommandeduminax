import "server-only";
import { eq } from "drizzle-orm";
import { connection } from "next/server";
import type { Id, RechercheCatalogueDTO, Resultat, SourceQuestion } from "@/lib/types";
import { edition, question } from "../../../db/schema";
import { enResultat, ErreurAcces, exigerMembre, exigerSession } from "@/server/acces";
import * as catalogue from "@/server/catalogue/service";
import { idCommunaute } from "@/server/communaute";
import { db } from "@/server/db";
import { modeSimulation } from "@/server/mode";
import { exigerSimulationAutorisee } from "@/server/simulation/garde";
import * as simulation from "@/server/simulation/moteur";

/** Recherche d'œuvres pour une question (catégorie ou question « œuvre »), réservée aux membres. */
export async function rechercheCatalogue(questionId: Id, texte: string): Promise<Resultat<RechercheCatalogueDTO>> {
  await connection();
  if (modeSimulation()) {
    exigerSimulationAutorisee();
    return simulation.rechercheCatalogue(questionId, texte);
  }
  return enResultat(async () => {
    const compte = await exigerSession();
    await exigerMembre(compte);
    if (!/^[0-9a-f-]{36}$/.test(questionId)) throw new ErreurAcces("INTROUVABLE", "Question introuvable.");
    const [ligne] = await db()
      .select({ type: question.type, source: question.source, groupeId: edition.groupeId })
      .from(question)
      .innerJoin(edition, eq(edition.id, question.editionId))
      .where(eq(question.id, questionId));
    if (!ligne || ligne.groupeId !== (await idCommunaute()) || (ligne.type !== "categorie" && ligne.type !== "oeuvre")) {
      throw new ErreurAcces("INTROUVABLE", "Question introuvable.");
    }
    return catalogue.chercher(ligne.source as SourceQuestion | null, texte);
  });
}
