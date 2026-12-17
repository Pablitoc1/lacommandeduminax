import { palmares } from "@/server/lecture/palmares";
import { imagePalmares } from "@/server/palmares/image";

/**
 * Image du palmarès (PNG 1080 × 1920), mêmes droits que `palmares(editionId)` :
 * l'administrateur pendant la cérémonie, tous les membres connectés une fois publiée.
 */
export async function GET(_requete: Request, contexte: { params: Promise<{ id: string }> }): Promise<Response> {
  const { id } = await contexte.params;
  const p = await palmares(id);
  if (!p.ok) {
    const statut = p.erreur === "NON_CONNECTE" ? 401 : p.erreur === "INTROUVABLE" ? 404 : 403;
    return new Response(null, { status: statut, headers: { "Cache-Control": "no-store" } });
  }
  const nom = `${p.donnees.edition.nom}-${p.donnees.edition.annee}`.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return imagePalmares(p.donnees, {
    "Cache-Control": "private, no-cache",
    "Content-Disposition": `inline; filename="${nom}.png"`,
    "X-Content-Type-Options": "nosniff",
  });
}
