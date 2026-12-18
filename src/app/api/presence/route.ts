import { origineAcceptee } from "@/server/auth/requete";
import { signalPresence } from "@/server/activite/presence";

/**
 * Temps passé sur le site (src/components/site/Presence.tsx) : un petit envoi par minute, page visible seulement.
 * Réponse : `{ suivre }` ; false pour un visiteur sans compte, qui arrête d'envoyer.
 */
export async function POST(requete: Request): Promise<Response> {
  const entetes = { "Cache-Control": "no-store" };
  if (!origineAcceptee(requete.headers.get("origin"))) return Response.json({ suivre: false }, { status: 403, headers: entetes });
  const texte = await requete.text();
  let brut: unknown = null;
  if (texte.length <= 1000) {
    try {
      brut = JSON.parse(texte);
    } catch {}
  }
  return Response.json(await signalPresence(brut), { headers: entetes });
}
