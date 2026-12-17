import { ErreurAcces } from "@/server/acces";
import { relayerExtrait, trouverExtrait } from "@/server/catalogue/extraits";
import { ErreurCatalogue } from "@/server/catalogue/types";
import { membreConnecte } from "@/server/fichiers/acces";
import { modeSimulation } from "@/server/mode";
import { extraitSimule } from "@/server/simulation/extrait";

/**
 * Extrait musical de 30 s d'une œuvre musicale (`?cle=deezer:son:…`, `deezer:album:…`, `deezer:artiste:…` ou une suggestion `manuel:son:…`),
 * relayé par notre serveur sans être gardé. `&infos=1` : le titre et l'artiste joués, en JSON.
 * Réservé aux membres connectés, comme les images.
 */
export async function GET(requete: Request): Promise<Response> {
  try {
    await membreConnecte();
  } catch (e) {
    if (e instanceof ErreurAcces) return new Response(null, { status: e.code === "NON_CONNECTE" ? 401 : 403 });
    throw e;
  }
  const params = new URL(requete.url).searchParams;
  const cle = params.get("cle") ?? "";
  const infos = params.has("infos");

  if (modeSimulation() && /^simu:(son|album|artiste):/.test(cle)) {
    if (infos) return Response.json({ titre: "Extrait de démonstration", artiste: null }, { headers: { "Cache-Control": "no-store" } });
    const son = extraitSimule(cle);
    return new Response(son as BodyInit, { headers: { "Content-Type": "audio/wav", "Content-Length": String(son.byteLength), "Cache-Control": "no-store" } });
  }

  let trouve;
  try {
    trouve = await trouverExtrait(cle);
  } catch (e) {
    if (e instanceof ErreurCatalogue) return new Response(null, { status: 503, headers: { "Cache-Control": "no-store" } });
    throw e;
  }
  if (!trouve) return new Response(null, { status: 404, headers: { "Cache-Control": "private, max-age=600" } });
  if (infos) return Response.json({ titre: trouve.titre, artiste: trouve.artiste }, { headers: { "Cache-Control": "private, max-age=600" } });

  const son = await relayerExtrait(trouve.adresse, requete.headers.get("range"));
  return son ?? new Response(null, { status: 502, headers: { "Cache-Control": "no-store" } });
}
