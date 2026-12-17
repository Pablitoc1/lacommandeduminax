import "server-only";
import { connection } from "next/server";
import type { Id, ParticipationDTO, PropositionsCategorieDTO, Resultat } from "@/lib/types";
import { enResultat, ErreurAcces, exigerAdminSite, exigerMembre, exigerOrganisateur, exigerSession } from "@/server/acces";
import * as awards from "@/server/awards/editions";
import { idCommunaute } from "@/server/communaute";
import { modeSimulation } from "@/server/mode";
import * as reponses from "@/server/reponses/service";
import { exigerSimulationAutorisee } from "@/server/simulation/garde";
import * as simulation from "@/server/simulation/moteur";

/** Coulisses (organisation) : qui a participé à l'étape en cours, et combien (jamais le contenu). */
export async function participation(editionId: Id): Promise<Resultat<ParticipationDTO>> {
  await connection();
  if (modeSimulation()) {
    exigerSimulationAutorisee();
    return simulation.participation(editionId);
  }
  return enResultat(async () => {
    const compte = await exigerSession();
    const groupeId = await idCommunaute();
    await exigerOrganisateur(compte, groupeId);
    const e = await awards.lireEdition(editionId);
    if (!e || e.groupeId !== groupeId || e.origine !== "site") throw new ErreurAcces("INTROUVABLE", "Édition introuvable.");
    return reponses.participationEdition(e, groupeId);
  });
}

/** Administrateur : tout ce qui a été proposé, pour retirer un hors-sujet avant le vote (vide aux autres étapes). */
export async function propositionsAModerer(editionId: Id): Promise<Resultat<PropositionsCategorieDTO[]>> {
  await connection();
  if (modeSimulation()) {
    exigerSimulationAutorisee();
    return simulation.propositionsAModerer(editionId);
  }
  return enResultat(async () => {
    const compte = exigerAdminSite(await exigerSession());
    const groupeId = await idCommunaute();
    await exigerMembre(compte, groupeId);
    const e = await awards.lireEdition(editionId);
    if (!e || e.groupeId !== groupeId || e.origine !== "site") throw new ErreurAcces("INTROUVABLE", "Édition introuvable.");
    return reponses.propositionsAModerer(e);
  });
}
