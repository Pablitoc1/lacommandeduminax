import type { CodeErreur, Resultat } from "@/lib/types";

export const ok = <T>(donnees: T): Resultat<T> => ({ ok: true, donnees });

export const echec = <T = never>(erreur: CodeErreur, message: string, champs?: Record<string, string>): Resultat<T> =>
  champs ? { ok: false, erreur, message, champs } : { ok: false, erreur, message };
