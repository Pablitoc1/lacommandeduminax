import { connection } from "next/server";
import type { SanteDTO } from "@/lib/types";
import { baseRepond } from "@/server/db";

/**
 * Point de contrôle pour la préproduction et la production : 200 si l'application
 * et la base répondent, 503 sinon. Aucune donnée, jamais mis en cache.
 */
export async function GET(): Promise<Response> {
  await connection();
  const ok = await baseRepond();
  const corps: SanteDTO = { statut: ok ? "ok" : "erreur" };
  return Response.json(corps, {
    status: ok ? 200 : 503,
    headers: { "Cache-Control": "no-store" },
  });
}
