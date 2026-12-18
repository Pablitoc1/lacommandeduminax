import { adresseIp } from "@/server/auth/requete";
import { presence } from "@/server/salons/nain/service";

/** Un membre connecté se signale (toutes les 20 s) : qui est en ligne, et les défis qui l'attendent. Réponse : `Presence`. */
export async function GET(): Promise<Response> {
  return Response.json(await presence(await adresseIp()), { headers: { "Cache-Control": "no-store" } });
}
