"use server";

import type { CalendrierDTO, CandidatDTO, CandidatEntree, EditionResumeDTO, Id, Phase, Resultat, Valeur, ValeurEntree } from "@/lib/types";
import { refresh } from "next/cache";
import { enResultat, exigerAdminSite, exigerMembre, exigerSession } from "@/server/acces";
import { idCommunaute } from "@/server/communaute";
import { modeSimulation } from "@/server/mode";
import * as reponses from "@/server/reponses/service";
import { schemaCalendrier, schemaCle, schemaId, schemaPhase, schemaPropositions, schemaValeur, schemaVote, verifier } from "@/server/schemas";
import type { CompteConnecte } from "@/server/session";
import { exigerSimulationAutorisee } from "@/server/simulation/garde";
import * as simulation from "@/server/simulation/moteur";

// Les enregistrements automatiques (proposer, voter, repondre) ne rafraîchissent pas la page :
// l'écran garde son état et utilise la valeur renvoyée.

/** En base : session, membre de la communauté, puis le travail (qui renvoie déjà un Resultat). */
async function enBase<T>(travail: (compte: CompteConnecte, groupeId: Id) => Promise<Resultat<T>>): Promise<Resultat<T>> {
  const r = await enResultat(async () => {
    const compte = await exigerSession();
    const groupeId = await idCommunaute();
    await exigerMembre(compte, groupeId);
    return travail(compte, groupeId);
  });
  return r.ok ? r.donnees : r;
}

/** Remplace mes propositions pour une catégorie (liste vide = tout retirer). Étape « propositions ». */
export async function proposer(questionId: Id, candidats: CandidatEntree[]): Promise<Resultat<CandidatDTO[]>> {
  const id = verifier(schemaId, questionId);
  const liste = verifier(schemaPropositions, candidats);
  if (!id.ok) return id;
  if (!liste.ok) return liste;
  if (modeSimulation()) {
    exigerSimulationAutorisee();
    return simulation.proposer(id.donnees, liste.donnees);
  }
  return enBase((compte, groupeId) => reponses.proposer(compte, groupeId, id.donnees, liste.donnees));
}

/** Remplace mon vote pour une catégorie : les clés des nommés dans l'ordre du podium. Étape « vote ». */
export async function voter(questionId: Id, cles: string[]): Promise<Resultat<CandidatDTO[]>> {
  const id = verifier(schemaId, questionId);
  const liste = verifier(schemaVote, cles);
  if (!id.ok) return id;
  if (!liste.ok) return liste;
  if (modeSimulation()) {
    exigerSimulationAutorisee();
    return simulation.voter(id.donnees, liste.donnees);
  }
  return enBase((compte, groupeId) => reponses.voter(compte, groupeId, id.donnees, liste.donnees));
}

/** Répond à une question qui n'est pas une catégorie ; null efface (« Passer »). */
export async function repondre(questionId: Id, valeur: ValeurEntree | null): Promise<Resultat<Valeur | null>> {
  const id = verifier(schemaId, questionId);
  if (!id.ok) return id;
  let entree: ValeurEntree | null = null;
  if (valeur !== null) {
    const v = verifier(schemaValeur, valeur);
    if (!v.ok) return v;
    entree = v.donnees as ValeurEntree;
  }
  if (modeSimulation()) {
    exigerSimulationAutorisee();
    return simulation.repondre(id.donnees, entree);
  }
  return enBase((compte, groupeId) => reponses.repondre(compte, groupeId, id.donnees, entree));
}

/** Administrateur seul : passe à l'étape suivante (lancer la cérémonie = passer à « ceremonie »). */
export async function changerPhase(editionId: Id, phase: Phase): Promise<Resultat<EditionResumeDTO>> {
  const id = verifier(schemaId, editionId);
  const p = verifier(schemaPhase, phase);
  if (!id.ok) return id;
  if (!p.ok) return p;
  let r: Resultat<EditionResumeDTO>;
  if (modeSimulation()) {
    exigerSimulationAutorisee();
    r = simulation.changerPhase(id.donnees, p.donnees as Phase);
  } else {
    r = await enBase((compte, groupeId) => {
      exigerAdminSite(compte);
      return reponses.changerPhase(id.donnees, groupeId, p.donnees as Phase);
    });
  }
  if (r.ok) refresh();
  return r;
}

/** Administrateur seul : les dates prévues de chaque étape et le lien de la cérémonie, affichés à tous. */
export async function reglerCalendrier(editionId: Id, calendrier: CalendrierDTO): Promise<Resultat<EditionResumeDTO>> {
  const id = verifier(schemaId, editionId);
  const c = verifier(schemaCalendrier, calendrier);
  if (!id.ok) return id;
  if (!c.ok) return { ...c, message: "Date ou lien invalide. Le lien commence par https://." };
  const propre = c.donnees as CalendrierDTO;
  let r: Resultat<EditionResumeDTO>;
  if (modeSimulation()) {
    exigerSimulationAutorisee();
    r = simulation.reglerCalendrier(id.donnees, propre);
  } else {
    r = await enBase((compte, groupeId) => {
      exigerAdminSite(compte);
      return reponses.reglerCalendrier(id.donnees, groupeId, propre);
    });
  }
  if (r.ok) refresh();
  return r;
}

/** Administrateur seul : retire une proposition hors sujet pour tout le monde (propositions et nominations). */
export async function retirerProposition(questionId: Id, cle: string): Promise<Resultat<null>> {
  const id = verifier(schemaId, questionId);
  const c = verifier(schemaCle, cle);
  if (!id.ok) return id;
  if (!c.ok) return c;
  let r: Resultat<null>;
  if (modeSimulation()) {
    exigerSimulationAutorisee();
    r = simulation.retirerProposition(id.donnees, c.donnees);
  } else {
    r = await enBase((compte, groupeId) => {
      exigerAdminSite(compte);
      return reponses.retirerProposition(groupeId, id.donnees, c.donnees);
    });
  }
  if (r.ok) refresh();
  return r;
}
