import { NextResponse } from "next/server";
import { TYPES_CHERCHABLES } from "@/lib/tierlist";
import { consommer } from "@/server/auth/limiteur";
import { adresseIp } from "@/server/auth/requete";
import { chercher } from "@/server/catalogue/service";
import { imageCarte } from "@/server/tierlist/service";

/**
 * Recherche d'œuvres pour créer une tierlist : `?type=album|anime|jeu|livre|film&q=<texte>`.
 * Ouverte sans compte (décision du 17/12), limitée par adresse. Toujours par notre serveur.
 */
export async function GET(requete: Request): Promise<Response> {
  const p = new URL(requete.url).searchParams;
  const type = p.get("type") as (typeof TYPES_CHERCHABLES)[number];
  if (!TYPES_CHERCHABLES.includes(type)) return NextResponse.json({ resultats: [] }, { status: 400 });
  if (!consommer(`tierlist:recherche:${await adresseIp()}`, 60, 60_000)) return NextResponse.json({ resultats: [] }, { status: 429 });
  const r = await chercher(type, (p.get("q") ?? "").slice(0, 200));
  const resultats = r.resultats.flatMap((c) =>
    c.genre === "oeuvre"
      ? [{ cle: c.cle, titre: c.oeuvre.titre, sousTitre: c.oeuvre.sousTitre, image: c.oeuvre.affiche ? imageCarte(new URL(c.oeuvre.affiche.url, "http://x").searchParams.get("u")) : null }]
      : [],
  );
  return NextResponse.json({ resultats, sources: r.sources }, { headers: { "Cache-Control": "private, no-store" } });
}
