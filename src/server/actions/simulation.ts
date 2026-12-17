"use server";

import type { Id, MoiDTO, Phase, Resultat } from "@/lib/types";
import { refresh } from "next/cache";
import { schemaId, schemaPhase, verifier } from "@/server/schemas";
import { exigerSimulationAutorisee } from "@/server/simulation/garde";
import * as simulation from "@/server/simulation/moteur";

// Outils réservés au développement, pour voir chaque écran : changer de compte simulé,
// aller à n'importe quelle étape, tout remettre à zéro. Disparaîtront avec la simulation.

/** null = visiteur non connecté. Comptes : c-nain (admin), c-gorille, c-randonneur, c-coureur, c-chat, c-parrain. */
export async function simulationChangerCompte(compteId: Id | null): Promise<Resultat<MoiDTO | null>> {
  exigerSimulationAutorisee();
  if (compteId !== null && !verifier(schemaId, compteId).ok) return { ok: false, erreur: "INVALIDE", message: "Compte invalide." };
  const r = simulation.changerCompte(compteId);
  refresh();
  return r;
}

export async function simulationAllerALaPhase(phase: Phase): Promise<Resultat<null>> {
  exigerSimulationAutorisee();
  const p = verifier(schemaPhase, phase);
  if (!p.ok) return p;
  simulation.allerALaPhase(p.donnees as Phase);
  refresh();
  return { ok: true, donnees: null };
}

export async function simulationReinitialiser(): Promise<Resultat<null>> {
  exigerSimulationAutorisee();
  simulation.reinitialiser();
  refresh();
  return { ok: true, donnees: null };
}
