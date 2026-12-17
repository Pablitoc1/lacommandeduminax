import "server-only";
import { count, desc, eq } from "drizzle-orm";
import type { Carte } from "@/lib/balance";
import { carteBalance } from "../../../db/schema";
import { db } from "../db";

/** Les cartes perso des membres (écrites par les comptes), pour le paquet « Nos cartes ». */
export async function nosCartes(): Promise<Carte[]> {
  return db().select({ gauche: carteBalance.gauche, droite: carteBalance.droite }).from(carteBalance).orderBy(desc(carteBalance.creeLe)).limit(2000);
}

export async function nombreNosCartes(): Promise<number> {
  const [l] = await db().select({ n: count() }).from(carteBalance);
  return Number(l?.n ?? 0);
}

export async function garderCarte(c: Carte, auteurId: string): Promise<string> {
  const [l] = await db().insert(carteBalance).values({ gauche: c.gauche, droite: c.droite, auteurId }).returning({ id: carteBalance.id });
  return l.id;
}

export async function effacerCarte(id: string): Promise<void> {
  await db().delete(carteBalance).where(eq(carteBalance.id, id));
}
