import type { Resultat } from "@/lib/types";
import { adresseIp, origineAcceptee } from "@/server/auth/requete";
import { echec } from "@/server/resultat";
import { ouvrir } from "@/server/salons/file/service";

/** Ouvrir un salon de La file (avec ou sans compte). Réponse : `Resultat<{ code }>`. */
export async function POST(requete: Request): Promise<Response> {
  const r: Resultat<{ code: string }> = origineAcceptee(requete.headers.get("origin")) ? await ouvrir(await adresseIp()) : echec("INTERDIT", "Requête refusée.");
  return Response.json(r, { status: r.ok ? 200 : r.erreur === "TROP_DE_TENTATIVES" ? 429 : 400, headers: { "Cache-Control": "no-store" } });
}
