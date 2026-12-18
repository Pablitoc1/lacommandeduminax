import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { figurineDuCompte } from "@/lib/figurines";
import { compte } from "../../../db/schema";
import { jetonDuCookie } from "../auth/sessions";
import { prenomsBande } from "../bande";
import { db } from "../db";
import { compteDepuisJeton } from "../session";
import type { Identite } from "./moteur";

/**
 * Chaque appareil qui rejoint un salon reçoit un jeton aléatoire (cookie, illisible par la page) :
 * c'est lui qui retrouve sa place après une veille. Le serveur n'en garde que l'empreinte, en mémoire.
 */
const NOM_COOKIE =
  process.env.NOM_ENVIRONNEMENT === "production" || process.env.NOM_ENVIRONNEMENT === "preproduction" ? "__Host-balance" : "balance";

const empreinte = (jeton: string) => createHash("sha256").update(`balance:${jeton}`).digest("base64url");

/** L'empreinte du jeton de cet appareil, ou null s'il n'en a pas encore. */
export async function jetonAppareil(): Promise<string | null> {
  const v = (await cookies()).get(NOM_COOKIE)?.value;
  return v && v.length >= 20 && v.length <= 100 ? empreinte(v) : null;
}

/** Comme `jetonAppareil`, mais en crée un s'il manque (au moment de rejoindre). */
export async function jetonAppareilOuNouveau(): Promise<string> {
  const deja = await jetonAppareil();
  if (deja) return deja;
  const v = randomBytes(24).toString("base64url");
  (await cookies()).set(NOM_COOKIE, v, {
    httpOnly: true,
    sameSite: "lax",
    secure: NOM_COOKIE.startsWith("__Host-"),
    path: "/",
    maxAge: 30 * 24 * 3600,
  });
  return empreinte(v);
}

/** Le compte connecté, avec son nom et sa figurine ; null pour un visiteur. */
export async function identiteDuCompte(): Promise<Identite | null> {
  const c = await compteDepuisJeton(await jetonDuCookie());
  if (!c || c.desactive) return null;
  const [l] = await db().select({ figurine: compte.figurine }).from(compte).where(eq(compte.id, c.id));
  return { nom: c.nomAffiche, figurine: figurineDuCompte(prenomsBande(), l?.figurine, c.identifiant), compteId: c.id, admin: c.adminSite };
}
