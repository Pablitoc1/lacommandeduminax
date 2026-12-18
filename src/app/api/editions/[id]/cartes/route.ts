import { paquetPerso } from "@/lib/cartes";
import { refus } from "@/server/cartes/lecture";
import { recap } from "@/server/lecture/recap";

/**
 * Mon paquet de cartes (JSON `PaquetDTO`), pour l'écran de fin des nominations qui en montre trois juste après « Terminer ».
 * Le compte connecté seul, mêmes droits que `/recap/<édition>` ; mes réponses secrètes y sont, marquées `secret`.
 */
export async function GET(_requete: Request, contexte: { params: Promise<{ id: string }> }): Promise<Response> {
  const { id } = await contexte.params;
  const r = await recap(id);
  if (!r.ok) return refus(r.erreur === "NON_CONNECTE" ? 401 : r.erreur === "INTROUVABLE" ? 404 : 403);
  return Response.json(paquetPerso(r.donnees), { headers: { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" } });
}
