import { recitPerso } from "@/components/recap/chapitres";
import { recap } from "@/server/lecture/recap";
import { imageRecap } from "@/server/recap/image";

/** Mes cartes « Mon année » (PNG 1080 × 1920) : le compte connecté seul, mêmes droits que `recap(editionId)`. */
export async function GET(requete: Request, contexte: { params: Promise<{ id: string }> }): Promise<Response> {
  const { id } = await contexte.params;
  // `?carte=<thème>` : la carte d'un thème ; sans : la carte de l'année.
  const carte = new URL(requete.url).searchParams.get("carte");
  const r = await recap(id);
  if (!r.ok) {
    const statut = r.erreur === "NON_CONNECTE" ? 401 : r.erreur === "INTROUVABLE" ? 404 : 403;
    return new Response(null, { status: statut, headers: { "Cache-Control": "no-store" } });
  }
  const theme = carte && /^[a-z]{2,12}$/.test(carte) ? carte : null;
  const nom = `${theme ?? "mon-annee"}-${r.donnees.edition.annee}`;
  return imageRecap(recitPerso(r.donnees), theme, {
    "Cache-Control": "private, no-store",
    "Content-Disposition": `inline; filename="${nom}.png"`,
    "X-Content-Type-Options": "nosniff",
  });
}
