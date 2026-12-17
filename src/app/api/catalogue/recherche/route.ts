import { rechercheCatalogue } from "@/server/lecture/catalogue";

/**
 * Recherche d'œuvres dans les catalogues externes, par notre serveur : `?question=<id>&q=<texte>`.
 * Le navigateur ne contacte jamais un catalogue lui-même.
 */
export async function GET(requete: Request): Promise<Response> {
  const parametres = new URL(requete.url).searchParams;
  const resultat = await rechercheCatalogue(parametres.get("question") ?? "", (parametres.get("q") ?? "").slice(0, 200));
  const statut = resultat.ok ? 200 : resultat.erreur === "NON_CONNECTE" ? 401 : resultat.erreur === "INTROUVABLE" ? 404 : 403;
  return Response.json(resultat, { status: statut, headers: { "Cache-Control": "private, no-store" } });
}
