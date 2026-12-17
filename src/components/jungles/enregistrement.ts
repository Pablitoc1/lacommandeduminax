"use client";

import { useCallback, useRef, useState } from "react";
import type { Resultat } from "@/lib/types";

export type EtatEnregistrement = { etat: "repos" | "encours" | "ok" | "erreur"; message?: string; numero?: number; recharger?: boolean };

/** Un envoi qui n'arrive pas : on réessaie une fois (le serveur redémarre parfois pendant une mise à jour). */
async function avecUnEssaiDePlus<T>(envoi: () => Promise<Resultat<T>>): Promise<Resultat<T>> {
  try {
    return await envoi();
  } catch {
    await new Promise((fin) => setTimeout(fin, 2000));
    return envoi();
  }
}

/**
 * Enregistrement immédiat : chaque changement part tout de suite au serveur.
 * Seule la dernière réponse compte (un envoi plus ancien qui revient après est ignoré).
 */
export function useEnregistrement() {
  const [etat, setEtat] = useState<EtatEnregistrement>({ etat: "repos" });
  const dernier = useRef(0);

  const enregistrer = useCallback(async <T,>(envoi: () => Promise<Resultat<T>>): Promise<Resultat<T> | null> => {
    const numero = ++dernier.current;
    setEtat({ etat: "encours" });
    let r: Resultat<T>;
    let recharger = false;
    try {
      r = await avecUnEssaiDePlus(envoi);
    } catch {
      // En ligne mais refusé deux fois : le site vient sans doute d'être mis à jour, la page doit être rechargée.
      recharger = typeof navigator === "undefined" || navigator.onLine;
      r = { ok: false, erreur: "INVALIDE", message: recharger ? "Le site vient d'être mis à jour." : "Pas de connexion. Réessaie." };
    }
    if (numero !== dernier.current) return null;
    setEtat(r.ok ? { etat: "ok", numero } : { etat: "erreur", message: r.message, recharger });
    return r;
  }, []);

  const oublier = useCallback(() => setEtat({ etat: "repos" }), []);

  return { etat, enregistrer, oublier };
}
