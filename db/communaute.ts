import { eq } from "drizzle-orm";
import type { PostgresJsDatabase } from "drizzle-orm/postgres-js";
import * as schema from "./schema";

export type Base = PostgresJsDatabase<typeof schema>;

/** Nom de la communauté unique de la V1 (tous les comptes en sont membres). */
export const NOM_COMMUNAUTE = "La Commande du Minax";

/** Renvoie l'id de la communauté unique, en la créant si elle n'existe pas (sans doublon possible). */
export async function assurerCommunaute(base: Base): Promise<string> {
  await base
    .insert(schema.groupe)
    .values({ nom: NOM_COMMUNAUTE, communaute: true })
    .onConflictDoNothing({ target: schema.groupe.communaute, where: eq(schema.groupe.communaute, true) });
  const [ligne] = await base
    .select({ id: schema.groupe.id })
    .from(schema.groupe)
    .where(eq(schema.groupe.communaute, true));
  return ligne.id;
}
