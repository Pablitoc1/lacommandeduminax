import "server-only";
import { connection } from "next/server";
import { nomsFigurines } from "@/lib/bande";

/** Rôle de chaque figurine → surnom affiché (`src/lib/bande.ts`). */
export async function nomsBande(): Promise<Record<string, string>> {
  await connection();
  return nomsFigurines();
}
