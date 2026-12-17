import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import type { Base } from "../../db/communaute";
import * as schema from "../../db/schema";

/**
 * Accès à la base PostgreSQL. Une seule réserve de connexions par processus,
 * créée au premier usage (le serveur démarre même si la base est absente).
 * L'adresse vient de DATABASE_URL, jamais du code.
 */
type Connexion = { client: postgres.Sql; base: Base };
const CLE = Symbol.for("minax.db");
type AvecConnexion = typeof globalThis & { [CLE]?: Connexion };

function connexion(): Connexion {
  const g = globalThis as AvecConnexion;
  if (!g[CLE]) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL manquante : voir .env.exemple");
    const client = postgres(url, { max: 10, idle_timeout: 30, connect_timeout: 5, onnotice: () => {} });
    g[CLE] = { client, base: drizzle(client, { schema }) };
  }
  return g[CLE];
}

export function db(): Base {
  return connexion().base;
}

/** Vérifie que la base répond (pour /api/sante). */
export async function baseRepond(): Promise<boolean> {
  try {
    await connexion().client`select 1`;
    return true;
  } catch {
    return false;
  }
}

/** Ferme les connexions (tests et scripts). */
export async function fermerBase(): Promise<void> {
  const g = globalThis as AvecConnexion;
  const c = g[CLE];
  g[CLE] = undefined;
  await c?.client.end({ timeout: 5 });
}
