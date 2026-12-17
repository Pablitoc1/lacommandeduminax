import { PHASES, type Phase } from "@/lib/types";

/** La phase qui suit, ou null après la publication. */
export function phaseSuivante(phase: Phase): Phase | null {
  const i = PHASES.indexOf(phase);
  return i >= 0 && i < PHASES.length - 1 ? PHASES[i + 1] : null;
}

/** On avance d'une seule étape à la fois, jamais en arrière. */
export function peutPasserA(actuelle: Phase, cible: Phase): boolean {
  return phaseSuivante(actuelle) === cible;
}

/**
 * Un seul retour possible : rouvrir les propositions pendant les nominations (faux clic de l'admin).
 * Personne n'a encore voté ; les nommés seront recalculés à la prochaine annonce.
 */
export function peutRevenirA(actuelle: Phase, cible: Phase): boolean {
  return actuelle === "nominations" && cible === "propositions";
}

/** true si `phase` est atteinte ou dépassée. */
export function phaseAtteinte(phase: Phase, repere: Phase): boolean {
  return PHASES.indexOf(phase) >= PHASES.indexOf(repere);
}
