import "server-only";
import { connection } from "next/server";
import type { Id, PalmaresDTO, Resultat } from "@/lib/types";
import { enResultat, ErreurAcces, exigerMembre, exigerSession } from "@/server/acces";
import * as awards from "@/server/awards/editions";
import { idCommunaute } from "@/server/communaute";
import { modeSimulation } from "@/server/mode";
import * as reponses from "@/server/reponses/service";
import { exigerSimulationAutorisee } from "@/server/simulation/garde";
import * as simulation from "@/server/simulation/moteur";

/**
 * Résultats complets d'une édition : ce que montre la cérémonie, puis le palmarès.
 * Administrateur seul pendant la phase « ceremonie », tous les comptes une fois « publiee ».
 */
export async function palmares(editionId: Id): Promise<Resultat<PalmaresDTO>> {
  await connection();
  if (modeSimulation()) {
    exigerSimulationAutorisee();
    return simulation.palmares(editionId);
  }
  return enResultat(async () => {
    const compte = await exigerSession();
    await exigerMembre(compte);
    const e = await awards.lireEdition(editionId);
    if (!e || e.groupeId !== (await idCommunaute())) throw new ErreurAcces("INTROUVABLE", "Édition introuvable.");
    if (e.origine === "site") {
      const visible = e.phase === "publiee" || (e.phase === "ceremonie" && compte.adminSite);
      if (!visible) throw new ErreurAcces("MAUVAISE_PHASE", "Les résultats ne sont pas encore connus.");
      return reponses.palmaresEdition(e);
    }
    const questions = (await awards.questionsEdition(e)).map((q) => ({ ...q, lAnDernier: null }));
    return { edition: awards.resumeEdition(e), resultats: await awards.resultatsTexte(questions), predictionsPrecedentes: null };
  });
}
