"use client";

import { useEffect, useRef } from "react";
import type { VueNain } from "@/lib/nain";
import { jouerEffet, type Effet } from "@/components/son/effets";

/**
 * Ce que le duel fait entendre quand la vue du serveur change : quelqu'un arrive, la question s'ouvre (la sonnette),
 * l'adversaire répond, la révélation (juste ou faux), la fin. Mes propres choix sonnent au toucher (PartieNain).
 */
export function effetDuNain(avant: VueNain | null, apres: VueNain): Effet | null {
  if (!avant) return null;
  const q = apres.question;
  if (avant.phase !== apres.phase || avant.question?.numero !== q?.numero) {
    if (apres.phase === "fin") {
      const moi = apres.joueurs.find((j) => j.id === apres.moi);
      const autre = apres.joueurs.find((j) => j.id !== apres.moi);
      return !autre || (moi && moi.score >= autre.score) ? "victoire" : "tampon";
    }
    if (apres.phase === "revele" && q) return q.choixDe?.[apres.moi] === q.juste ? "valider" : "erreur";
    if (apres.phase === "question") return "cloche";
    return null;
  }
  if (apres.joueurs.length > avant.joueurs.length) return "entree";
  const autres = (v: VueNain) => v.joueurs.filter((j) => j.id !== v.moi && j.repondu).length;
  if (autres(apres) > autres(avant)) return "pose";
  return null;
}

export function useSonsNain(vue: VueNain | null) {
  const avant = useRef<VueNain | null>(null);
  useEffect(() => {
    if (!vue) return;
    const effet = effetDuNain(avant.current, vue);
    avant.current = vue;
    if (effet) jouerEffet(effet);
  }, [vue]);
}

/** Les dernières secondes du chrono : un tic par seconde. Le compte à rebours du départ : un bip par chiffre. */
export function useTicFinal(secondes: number | null, seuil = 4, effet: Effet = "tic") {
  const derniere = useRef<number | null>(null);
  useEffect(() => {
    if (secondes === null) return;
    if (secondes !== derniere.current && secondes > 0 && secondes <= seuil) jouerEffet(effet);
    derniere.current = secondes;
  }, [secondes, seuil, effet]);
}
