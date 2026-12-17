import "server-only";
import { connection } from "next/server";
import { nomsFigurines } from "@/lib/bande";
import { prenomsBande } from "@/server/bande";

/** Rôle de chaque figurine → nom affiché, lu à chaque requête (la variable du serveur, pas celle de la construction). */
export async function nomsBande(): Promise<Record<string, string>> {
  await connection();
  return nomsFigurines(prenomsBande());
}
