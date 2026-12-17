"use client";

import { createContext, use, type ReactNode } from "react";
import { nomFigurine } from "@/lib/tierlist";

/** Rôle de chaque figurine → prénom affiché, lu sur le serveur (`src/lib/bande.ts`) et transmis par la page. */
const Noms = createContext<Record<string, string>>({});

export function NomsBande({ noms, children }: { noms: Record<string, string>; children: ReactNode }) {
  return <Noms value={noms}>{children}</Noms>;
}

/** Le nom affiché d'une figurine : son prénom, sinon le nom de son rôle. */
export function useNomFigurine(): (f: string) => string {
  const noms = use(Noms);
  return (f) => noms[f] ?? nomFigurine(f);
}
