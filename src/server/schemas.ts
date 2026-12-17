/**
 * Vérification de tout ce qui arrive du navigateur (zod).
 * Les actions refusent une entrée qui ne passe pas, avant toute autre logique.
 */
import { z } from "zod";
import { PHASES, type Resultat } from "@/lib/types";
import { echec, ok } from "./resultat";

export const schemaId = z.string().min(1).max(100);
export const schemaCle = z.string().min(3).max(300);

export const schemaCandidat = z.object({
  cle: schemaCle,
  titre: z.string().trim().min(1).max(140).optional(),
});

export const schemaPropositions = z.array(schemaCandidat).max(10);
export const schemaVote = z.array(schemaCle).max(10);
export const schemaPhase = z.enum(PHASES as [string, ...string[]]);

const schemaDate = z.iso.datetime({ offset: true });
/** Lien de la cérémonie : une adresse https, pas plus. */
const schemaLien = z.url({ protocol: /^https$/ }).max(300);
export const schemaCalendrier = z.object({
  dates: z.object({ propositions: schemaDate.optional(), nominations: schemaDate.optional(), vote: schemaDate.optional(), ceremonie: schemaDate.optional() }).strict(),
  lienCeremonie: schemaLien.nullable(),
});

export const schemaValeur = z.discriminatedUnion("type", [
  z.object({ type: z.literal("oeuvre"), candidats: z.array(schemaCandidat).max(10) }),
  z.object({ type: z.literal("note"), note: z.number().int().min(1).max(10) }),
  z.object({ type: z.literal("mot"), texte: z.string().trim().min(1).max(140) }),
  z.object({ type: z.literal("choix"), option: z.string().min(1).max(100) }),
  z.object({ type: z.literal("choix_multiple"), options: z.array(z.string().min(1).max(100)).max(20) }),
  z.object({ type: z.literal("membre"), compteId: schemaId, texte: z.string().trim().max(140).optional() }),
  z.object({ type: z.literal("moment"), texte: z.string().trim().max(800).optional(), mediaId: schemaId.optional() }),
]);

export const schemaPseudo = z.string().trim().min(2).max(30);
export const schemaMotDePasse = z.string().min(8).max(200);

/** Vérifie une entrée ; en cas d'échec, renvoie un Resultat « INVALIDE » prêt à rendre. */
export function verifier<S extends z.ZodType>(schema: S, entree: unknown): Resultat<z.infer<S>> {
  const r = schema.safeParse(entree);
  return r.success ? ok(r.data) : echec("INVALIDE", "Réponse invalide.");
}
