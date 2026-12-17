import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { Readable } from "node:stream";
import { ErreurAcces } from "@/server/acces";
import { membreConnecte } from "@/server/fichiers/acces";
import { aServir } from "@/server/fichiers/service";

/**
 * Lecture d'une photo ou d'une vidéo, réservée aux membres connectés. `?taille=vignette` : la petite image.
 * Les vidéos se lisent par morceaux (en-tête Range), comme l'attendent les téléphones.
 */
export async function GET(requete: Request, contexte: { params: Promise<{ id: string }> }): Promise<Response> {
  try {
    await membreConnecte();
  } catch (e) {
    if (e instanceof ErreurAcces) return new Response(null, { status: e.code === "NON_CONNECTE" ? 401 : 403 });
    throw e;
  }
  const { id } = await contexte.params;
  const vignette = new URL(requete.url).searchParams.get("taille") === "vignette";
  const fichier = await aServir(id, vignette);
  if (!fichier) return new Response(null, { status: 404, headers: { "Cache-Control": "no-store" } });
  const taille = (await stat(fichier.chemin)).size;
  const entetes: Record<string, string> = {
    "Content-Type": fichier.mime,
    "Accept-Ranges": "bytes",
    // Un identifiant ne change jamais de contenu : le navigateur garde le fichier, pour lui seul.
    "Cache-Control": "private, max-age=31536000, immutable",
    "X-Content-Type-Options": "nosniff",
    "Cross-Origin-Resource-Policy": "same-origin",
    "Content-Security-Policy": "default-src 'none'; sandbox",
  };
  const plage = /^bytes=(\d*)-(\d*)$/.exec(requete.headers.get("range") ?? "");
  if (plage && (plage[1] || plage[2])) {
    const debut = plage[1] ? Number(plage[1]) : Math.max(0, taille - Number(plage[2]));
    const fin = plage[1] && plage[2] ? Math.min(Number(plage[2]), taille - 1) : taille - 1;
    if (debut >= taille || debut > fin) {
      return new Response(null, { status: 416, headers: { ...entetes, "Content-Range": `bytes */${taille}` } });
    }
    const flux = Readable.toWeb(createReadStream(fichier.chemin, { start: debut, end: fin })) as ReadableStream;
    return new Response(flux, {
      status: 206,
      headers: { ...entetes, "Content-Range": `bytes ${debut}-${fin}/${taille}`, "Content-Length": String(fin - debut + 1) },
    });
  }
  const flux = Readable.toWeb(createReadStream(fichier.chemin)) as ReadableStream;
  return new Response(flux, { headers: { ...entetes, "Content-Length": String(taille) } });
}
