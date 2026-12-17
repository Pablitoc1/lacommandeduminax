import "server-only";
import { headers } from "next/headers";
import { cleAdresse } from "./limiteur";

/**
 * Adresse IP du visiteur. Caddy, devant l'application, remplace l'en-tête X-Forwarded-For
 * par l'adresse réelle (il ne fait confiance à aucun en-tête venu d'Internet).
 * Sert seulement aux limites contre les abus ; jamais enregistrée. IPv6 : regroupée par /64.
 */
export async function adresseIp(): Promise<string> {
  const h = await headers();
  return cleAdresse(h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "inconnue");
}

/** Origine et domaine du site, pour les passkeys. Obligatoires en préproduction et en production. */
export function configurationSite(): { origine: string; rpId: string } {
  const env = process.env.NOM_ENVIRONNEMENT;
  const origine = process.env.ORIGINE_SITE;
  const rpId = process.env.RP_ID;
  if ((env === "production" || env === "preproduction") && (!origine || !rpId)) {
    throw new Error("ORIGINE_SITE et RP_ID sont obligatoires.");
  }
  return { origine: origine || "http://localhost:3000", rpId: rpId || "localhost" };
}

/** Une requête POST vient-elle bien de notre site ? (protection contre les requêtes d'autres sites) */
export function origineAcceptee(origineRecue: string | null): boolean {
  return origineRecue === configurationSite().origine;
}
