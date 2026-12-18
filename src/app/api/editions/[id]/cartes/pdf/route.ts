import { pdfCartes } from "@/server/cartes/export";
import { demandeDe, entetes, paquetAExporter, prefixe, refus } from "@/server/cartes/lecture";

/** Le PDF : une page par carte, puis le ticket. Mêmes paramètres et mêmes droits que l'image d'une carte. */
export async function GET(requete: Request, contexte: { params: Promise<{ id: string }> }): Promise<Response> {
  const { id } = await contexte.params;
  const lu = await paquetAExporter(id, demandeDe(requete));
  if (!lu.ok) return refus(lu.statut);
  const pdf = await pdfCartes(lu.paquet);
  return new Response(pdf as Uint8Array<ArrayBuffer>, { headers: entetes(lu.paquet, "application/pdf", `${prefixe(lu.paquet)}.pdf`, true) });
}
