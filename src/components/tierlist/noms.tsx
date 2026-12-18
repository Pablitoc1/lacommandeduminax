"use client";

import { createContext, use, type ReactNode } from "react";
import { surnomDe } from "@/lib/bande";

/** Rôle de chaque figurine → surnom affiché (`src/lib/bande.ts`), transmis par la page. */
const Noms = createContext<Record<string, string>>({});

export function NomsBande({ noms, children }: { noms: Record<string, string>; children: ReactNode }) {
  return <Noms value={noms}>{children}</Noms>;
}

/** Le nom affiché d'une figurine : son surnom, sinon le nom de son rôle. */
export function useNomFigurine(): (f: string) => string {
  const noms = use(Noms);
  return (f) => noms[f] ?? surnomDe(f);
}
