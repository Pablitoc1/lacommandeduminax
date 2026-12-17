import "server-only";
import { connection } from "next/server";
import type { AnnonceEditionDTO, EditionDTO, EditionResumeDTO, Id, PropositionsDTO, Resultat } from "@/lib/types";
import { enResultat, exigerMembre, exigerSession } from "@/server/acces";
import * as awards from "@/server/awards/editions";
import { idCommunaute } from "@/server/communaute";
import { modeSimulation } from "@/server/mode";
import * as reponses from "@/server/reponses/service";
import { exigerSimulationAutorisee } from "@/server/simulation/garde";
import * as simulation from "@/server/simulation/moteur";

/** L'édition en cours pour le compte connecté (null : rien d'ouvert pour lui). */
export async function editionEnCours(): Promise<Resultat<EditionDTO | null>> {
  await connection();
  if (modeSimulation()) {
    exigerSimulationAutorisee();
    return simulation.editionEnCours();
  }
  return enResultat(async () => {
    const compte = await exigerSession();
    await exigerMembre(compte);
    const groupeId = await idCommunaute();
    const e = await awards.editionCourante(groupeId);
    if (!e || (e.phase === "preparation" && !compte.adminSite)) return null;
    return reponses.editionPourCompte(e, compte, groupeId);
  });
}

/**
 * Avant l'ouverture, pour un membre qui ne voit pas encore l'édition : son nom et ses dates, rien d'autre.
 * null si une édition est déjà visible (voir `editionEnCours`) ou s'il n'y en a pas.
 */
export async function annonceEdition(): Promise<Resultat<AnnonceEditionDTO | null>> {
  await connection();
  if (modeSimulation()) {
    exigerSimulationAutorisee();
    return simulation.annonceEdition();
  }
  return enResultat(async () => {
    await exigerMembre(await exigerSession());
    const e = await awards.editionCourante(await idCommunaute());
    if (!e || e.phase !== "preparation") return null;
    return { nom: e.nom, annee: e.annee, calendrier: awards.calendrierEdition(e) };
  });
}

/**
 * L'accueil, pour tout le monde (visiteur compris) : l'édition en cours en résumé (nom, année, étape, dates), sans rien de personnel.
 * Même en préparation, pour annoncer l'édition qui arrive. Le lien de la cérémonie reste réservé aux membres. null : aucune édition.
 */
export async function vitrine(): Promise<EditionResumeDTO | null> {
  await connection();
  if (modeSimulation()) {
    exigerSimulationAutorisee();
    return sansLienCeremonie(simulation.vitrine());
  }
  const e = await awards.editionCourante(await idCommunaute());
  return e ? sansLienCeremonie(awards.resumeEdition(e)) : null;
}

function sansLienCeremonie(e: EditionResumeDTO): EditionResumeDTO {
  return { ...e, calendrier: { ...e.calendrier, lienCeremonie: null } };
}

/** Pendant les propositions : les plus gros succès et ce que les autres ont déjà proposé. */
export async function propositions(questionId: Id): Promise<Resultat<PropositionsDTO>> {
  await connection();
  if (modeSimulation()) {
    exigerSimulationAutorisee();
    return simulation.propositions(questionId);
  }
  return enResultat(async () => {
    const compte = await exigerSession();
    await exigerMembre(compte);
    return reponses.propositionsPourCompte(compte, await idCommunaute(), questionId);
  });
}

/** Les éditions publiées, la plus récente d'abord (dont 2025, importée). */
export async function historique(): Promise<Resultat<EditionResumeDTO[]>> {
  await connection();
  if (modeSimulation()) {
    exigerSimulationAutorisee();
    return simulation.historique();
  }
  return enResultat(async () => {
    await exigerMembre(await exigerSession());
    return awards.editionsPubliees(await idCommunaute());
  });
}
