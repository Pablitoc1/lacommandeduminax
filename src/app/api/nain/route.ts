import type { Resultat } from "@/lib/types";
import { adresseIp, origineAcceptee } from "@/server/auth/requete";
import { echec } from "@/server/resultat";
import { ouvrir } from "@/server/salons/nain/service";

/** Ouvrir un salon du nain (avec ou sans compte) ; `{ defier }` invite un membre en ligne. Réponse : `Resultat<{ code }>`. */
export async function POST(requete: Request): Promise<Response> {
  if (!origineAcceptee(requete.headers.get("origin"))) return Response.json(echec("INTERDIT", "Requête refusée."), { status: 403 });
  let corps: unknown = {};
  try {
    corps = await requete.json();
  } catch {
    /* pas de corps : un salon sans invité */
  }
  const r: Resultat<{ code: string }> = await ouvrir(corps, await adresseIp());
  const statut = r.ok ? 200 : r.erreur === "TROP_DE_TENTATIVES" ? 429 : r.erreur === "INTERDIT" ? 403 : r.erreur === "INTROUVABLE" ? 404 : 400;
  return Response.json(r, { status: statut, headers: { "Cache-Control": "no-store" } });
}
