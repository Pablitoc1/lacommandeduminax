import "server-only";
import type { Id } from "@/lib/types";
import { ErreurAcces, exigerMembre, exigerSession } from "../acces";
import { modeSimulation } from "../mode";
import { exigerSimulationAutorisee } from "../simulation/garde";
import * as simulation from "../simulation/moteur";

/** Le compte connecté, membre de la communauté (simulation comprise) ; sinon une erreur d'accès. */
export async function membreConnecte(): Promise<Id> {
  if (modeSimulation()) {
    exigerSimulationAutorisee();
    const moi = simulation.moi();
    if (!moi) throw new ErreurAcces("NON_CONNECTE", "Connecte-toi.");
    return moi.compteId;
  }
  const compte = await exigerSession();
  await exigerMembre(compte);
  return compte.id;
}
