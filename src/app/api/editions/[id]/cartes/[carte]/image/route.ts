import { demandeDe, entetes, paquetAExporter, prefixe, refus } from "@/server/cartes/lecture";
import { imageCarte, imageTicket } from "@/server/cartes/rendu";

/**
 * L'image d'une carte (PNG 1080 × 1350), ou du ticket (`ticket` : 1080 de large, aussi long que lui).
 * `?tous=1` : le paquet de tout le monde ; `?secrets=1` : mes réponses secrètes visibles. Mêmes droits que les pages du récap.
 */
export async function GET(requete: Request, contexte: { params: Promise<{ id: string; carte: string }> }): Promise<Response> {
  const { id, carte } = await contexte.params;
  if (!/^[a-z]{2,12}$/.test(carte)) return refus(404);
  const lu = await paquetAExporter(id, demandeDe(requete));
  if (!lu.ok) return refus(lu.statut);
  const p = lu.paquet;
  if (carte === "ticket") return imageTicket(p.ticket, entetes(p, "image/png", `${prefixe(p)}-ticket.png`, false));
  const c = p.cartes.find((x) => x.id === carte);
  if (!c) return refus(404);
  // « La suite » n'a rien à montrer avant la cérémonie.
  if (c.fermee) return refus(403);
  return imageCarte(p, c, entetes(p, "image/png", `${prefixe(p)}-${c.id}.png`, false));
}
