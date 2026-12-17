import "server-only";
import { connection } from "next/server";
import type { Id, RecapDTO, RecapResumeDTO, Resultat } from "@/lib/types";
import { enResultat, ErreurAcces, exigerMembre, exigerSession } from "@/server/acces";
import * as awards from "@/server/awards/editions";
import { idCommunaute } from "@/server/communaute";
import { modeSimulation } from "@/server/mode";
import * as recaps from "@/server/reponses/recap";
import { exigerSimulationAutorisee } from "@/server/simulation/garde";
import * as simulation from "@/server/simulation/moteur";

/** Mon récap « Mon année » d'une édition : le compte connecté seul, dès les propositions. */
export async function recap(editionId: Id): Promise<Resultat<RecapDTO>> {
  await connection();
  if (modeSimulation()) {
    exigerSimulationAutorisee();
    return simulation.recap(editionId);
  }
  return enResultat(async () => {
    const compte = await exigerSession();
    await exigerMembre(compte);
    const groupeId = await idCommunaute();
    const e = /^[0-9a-f-]{36}$/.test(editionId) ? await awards.lireEdition(editionId) : null;
    if (!e || e.groupeId !== groupeId) throw new ErreurAcces("INTROUVABLE", "Édition introuvable.");
    return recaps.recapPourCompte(e, compte, groupeId);
  });
}

/** Mes récaps, pour le profil. */
export async function mesRecaps(): Promise<Resultat<RecapResumeDTO[]>> {
  await connection();
  if (modeSimulation()) {
    exigerSimulationAutorisee();
    return simulation.mesRecaps();
  }
  return enResultat(async () => {
    const compte = await exigerSession();
    await exigerMembre(compte);
    return recaps.mesRecaps(compte, await idCommunaute());
  });
}
