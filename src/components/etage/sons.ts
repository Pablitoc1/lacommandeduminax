"use client";

import { useEffect, useRef } from "react";
import type { VueEtage } from "@/lib/etage";
import { jouerEffet, type Effet } from "@/components/son/effets";

/**
 * Ce que la cabine fait entendre quand la vue du serveur change : quelqu'un monte, les portes s'ouvrent sur une question,
 * un autre vote, le verrou, la bonne réponse (juste ou faux), un joker, la chute, la fin. Mes propres votes sonnent au toucher.
 * Pas de musique tant que le PO ne l'a pas écoutée sur la planche (docs/decisions/validees/2026-12-18-dernier-etage.md).
 */
export function effetDeLEtage(avant: VueEtage | null, apres: VueEtage): Effet | null {
  if (!avant) return null;
  if (avant.phase !== apres.phase) {
    if (apres.phase === "fin") return apres.fin?.comment === "chute" ? "tampon" : "victoire";
    if (apres.phase === "verrou") return "couvercle";
    if (apres.phase === "revele" && apres.question) return apres.question.groupe === apres.question.juste ? "valider" : "erreur";
    if (apres.phase === "chute") return "erreur";
    return null;
  }
  if ((apres.annonce?.n ?? 0) > (avant.annonce?.n ?? 0)) return "carte";
  if (apres.joueurs.length > avant.joueurs.length) return "entree";
  const autres = (v: VueEtage) => v.joueurs.filter((j) => j.id !== v.moi && j.aVote).length;
  if (apres.phase === "question" && autres(apres) > autres(avant)) return "pose";
  return null;
}

export function useSonsEtage(vue: VueEtage | null) {
  const avant = useRef<VueEtage | null>(null);
  useEffect(() => {
    if (!vue) return;
    const effet = effetDeLEtage(avant.current, vue);
    avant.current = vue;
    if (effet) jouerEffet(effet);
  }, [vue]);
}

/** Un son quand une valeur change (portes qui s'ouvrent : la cloche), et les dernières secondes : un tic par seconde. */
export function useSonQuand(valeur: unknown, effet: Effet, actif = true) {
  const derniere = useRef(valeur);
  useEffect(() => {
    if (valeur !== derniere.current && actif) jouerEffet(effet);
    derniere.current = valeur;
  }, [valeur, effet, actif]);
}

export function useTicFinal(secondes: number | null, seuil = 5) {
  const derniere = useRef<number | null>(null);
  useEffect(() => {
    if (secondes === null) return;
    if (secondes !== derniere.current && secondes > 0 && secondes <= seuil) jouerEffet("tic");
    derniere.current = secondes;
  }, [secondes, seuil]);
}
