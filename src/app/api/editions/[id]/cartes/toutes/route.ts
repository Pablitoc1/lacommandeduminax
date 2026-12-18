import { zipCartes } from "@/server/cartes/export";
import { demandeDe, entetes, paquetAExporter, prefixe, refus } from "@/server/cartes/lecture";

/** Toutes les cartes et le ticket, en .zip. Mêmes paramètres et mêmes droits que l'image d'une carte. */
export async function GET(requete: Request, contexte: { params: Promise<{ id: string }> }): Promise<Response> {
  const { id } = await contexte.params;
  const lu = await paquetAExporter(id, demandeDe(requete));
  if (!lu.ok) return refus(lu.statut);
  const zip = await zipCartes(lu.paquet);
  return new Response(zip as Uint8Array<ArrayBuffer>, { headers: entetes(lu.paquet, "application/zip", `${prefixe(lu.paquet)}.zip`, true) });
}
