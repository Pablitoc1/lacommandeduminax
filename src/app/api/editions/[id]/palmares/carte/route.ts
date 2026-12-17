import { recitBande } from "@/components/recap/bande";
import { palmares } from "@/server/lecture/palmares";
import { imageRecap } from "@/server/recap/image";

/**
 * Les cartes du récap de la bande (PNG 1080 × 1920) : `?carte=<thème>` ou, sans, la carte de l'année.
 * Mêmes droits que `palmares(editionId)`, et seulement une fois le palmarès publié (pas pendant le show).
 */
export async function GET(requete: Request, contexte: { params: Promise<{ id: string }> }): Promise<Response> {
  const { id } = await contexte.params;
  const p = await palmares(id);
  if (!p.ok || p.donnees.edition.phase !== "publiee") {
    const statut = p.ok ? 403 : p.erreur === "NON_CONNECTE" ? 401 : p.erreur === "INTROUVABLE" ? 404 : 403;
    return new Response(null, { status: statut, headers: { "Cache-Control": "no-store" } });
  }
  const carte = new URL(requete.url).searchParams.get("carte");
  const theme = carte && /^[a-z]{2,12}$/.test(carte) ? carte : null;
  const nom = `${theme ?? "tout-le-monde"}-${p.donnees.edition.annee}`;
  return imageRecap(recitBande(p.donnees), theme, {
    "Cache-Control": "private, no-cache",
    "Content-Disposition": `inline; filename="${nom}.png"`,
    "X-Content-Type-Options": "nosniff",
  });
}
