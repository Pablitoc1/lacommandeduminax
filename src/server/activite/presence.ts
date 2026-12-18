import "server-only";
import { z } from "zod";
import { estZone, MAX_SECONDES_PAR_ENVOI, type Zone } from "@/lib/activite";
import { consommer } from "../auth/limiteur";
import { jetonDuCookie } from "../auth/sessions";
import { modeSimulation } from "../mode";
import { compteDepuisJeton } from "../session";
import { ajouterTemps } from "./service";

/** Ce que la page envoie : les secondes passées depuis le dernier envoi, par partie du site. */
const schema = z.object({ zones: z.record(z.string().max(20), z.number().finite().min(0).max(MAX_SECONDES_PAR_ENVOI)) }).strict();

/**
 * Un signal de présence (POST /api/presence). Rend `suivre: false` à un visiteur sans compte :
 * sa page arrête d'envoyer. Aucune adresse, aucune page précise n'est gardée : seulement le compte, le jour et la partie du site.
 */
export async function signalPresence(brut: unknown): Promise<{ suivre: boolean }> {
  if (modeSimulation()) return { suivre: false };
  const moi = await compteDepuisJeton(await jetonDuCookie());
  if (!moi || moi.desactive) return { suivre: false };
  const lu = schema.safeParse(brut);
  if (!lu.success || !consommer(`presence:${moi.id}`, 6, 60_000)) return { suivre: true };
  const zones: Partial<Record<Zone, number>> = {};
  for (const [z, s] of Object.entries(lu.data.zones)) if (estZone(z)) zones[z] = s;
  ajouterTemps(moi.id, zones);
  return { suivre: true };
}
