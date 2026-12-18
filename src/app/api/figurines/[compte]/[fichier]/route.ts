import { TAILLES_PORTRAIT, type TaillePortrait } from "@/lib/figurines";
import { portraitPerso } from "@/server/figurine-perso";

/**
 * Le portrait d'une figurine faite dans l'atelier : `/api/figurines/<compte>/<version>-<taille>.webp`.
 * Visible de tous, comme les portraits de la bande (une figurine, jamais une photo). L'adresse porte la version :
 * le navigateur garde l'image un an, et une figurine modifiée change d'adresse.
 */
const FORME = /^([0-9a-f]{8})-(128|256|512)\.webp$/;
const COMPTE = /^[0-9a-z_-]{1,64}$/;

export async function GET(_requete: Request, contexte: { params: Promise<{ compte: string; fichier: string }> }): Promise<Response> {
  const { compte, fichier } = await contexte.params;
  const m = FORME.exec(fichier);
  const taille = Number(m?.[2]) as TaillePortrait;
  if (!m || !COMPTE.test(compte) || !TAILLES_PORTRAIT.includes(taille)) return new Response(null, { status: 404 });
  const p = await portraitPerso(compte, taille);
  if (!p) return new Response(null, { status: 404, headers: { "Cache-Control": "no-store" } });
  return new Response(new Uint8Array(p.octets), {
    headers: {
      "Content-Type": "image/webp",
      // Une ancienne version demandée reçoit la figurine actuelle, gardée peu de temps.
      "Cache-Control": p.version === m[1] ? "public, max-age=31536000, immutable" : "public, max-age=60",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
    },
  });
}
