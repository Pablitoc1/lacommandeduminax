import "server-only";
import { and, eq, inArray, isNull } from "drizzle-orm";
import type { CandidatDTO, CandidatEntree, Id, SourceQuestion } from "@/lib/types";
import { compte, fichier, membre, oeuvre } from "../../../db/schema";
import { db } from "../db";
import { avecPhoto, colonnesPhoto, jointurePhoto } from "../fichiers/photos";
import { oeuvreDTO } from "../awards/editions";
import { enregistrer, rafraichirYoutube } from "../catalogue/service";

/** Candidats (œuvres du catalogue ou membres) : lecture par clé, et résolution de ce qu'envoie le navigateur. */

const normaliser = (texte: string) =>
  texte
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const PREFIXE_MEMBRE = "membre:";
const estUuid = (x: string) => /^[0-9a-f-]{36}$/.test(x);

/** Transforme des clés en candidats, dans le même ordre ; une clé inconnue disparaît. */
export async function candidatsParCles(cles: readonly string[]): Promise<CandidatDTO[]> {
  if (!cles.length) return [];
  const idsMembres = cles.filter((c) => c.startsWith(PREFIXE_MEMBRE)).map((c) => c.slice(PREFIXE_MEMBRE.length)).filter(estUuid);
  const clesOeuvres = cles.filter((c) => !c.startsWith(PREFIXE_MEMBRE));
  const [membres, oeuvres] = await Promise.all([
    idsMembres.length
      ? db()
          .select({ id: compte.id, nomAffiche: compte.nomAffiche, ...colonnesPhoto })
          .from(compte)
          .leftJoin(fichier, jointurePhoto)
          .where(inArray(compte.id, idsMembres))
      : [],
    clesOeuvres.length ? db().select().from(oeuvre).where(inArray(oeuvre.cle, clesOeuvres)) : [],
  ]);
  await rafraichirYoutube(oeuvres);
  const parCle = new Map<string, CandidatDTO>();
  for (const m of membres) {
    const cle = PREFIXE_MEMBRE + m.id;
    parCle.set(cle, { genre: "membre", cle, membre: { compteId: m.id, nomAffiche: m.nomAffiche, photo: avecPhoto(m).photo } });
  }
  for (const o of oeuvres) parCle.set(o.cle, { genre: "oeuvre", cle: o.cle, oeuvre: oeuvreDTO(o) });
  return cles.map((c) => parCle.get(c)).filter((c): c is CandidatDTO => c !== undefined);
}

export function libelleCandidat(c: CandidatDTO): string {
  return c.genre === "membre" ? c.membre.nomAffiche : c.oeuvre.sousTitre ? `${c.oeuvre.titre} – ${c.oeuvre.sousTitre}` : c.oeuvre.titre;
}

/** Ce candidat convient-il à la source de la question ? */
export function sourceAccepte(source: SourceQuestion | null, c: CandidatDTO): boolean {
  if (source === "membre") return c.genre === "membre";
  if (c.genre === "membre") return false;
  const t = c.oeuvre.type;
  if (t === "libre" || t === "lien" || source === "tout" || source === "libre") return true;
  if (source === "ecran") return t === "serie" || t === "anime";
  return t === source;
}

/**
 * Résout ce qu'envoie le navigateur : un membre actif du groupe, une œuvre déjà au catalogue,
 * un résultat de recherche dans un catalogue externe (relu par notre serveur, puis enregistré),
 * ou un texte libre (créé au catalogue s'il n'existe pas). null si un candidat est invalide.
 */
export async function resoudreCandidats(entrees: readonly CandidatEntree[], groupeId: Id): Promise<CandidatDTO[] | null> {
  const cles: string[] = [];
  for (const e of entrees) {
    if (e.cle.startsWith("libre:")) {
      const titre = e.titre?.replace(/[\p{Cc}\p{Cf}]/gu, "").trim();
      const slug = titre ? normaliser(titre) : "";
      if (!titre || !slug) return null;
      const cle = `libre:${slug}`.slice(0, 300);
      await db().insert(oeuvre).values({ cle, type: "libre", titre: titre.slice(0, 140), source: "libre" }).onConflictDoNothing();
      cles.push(cle);
    } else {
      cles.push(e.cle);
    }
  }
  if (new Set(cles).size !== cles.length) return null;
  await enregistrer(cles);
  const idsMembres = cles.filter((c) => c.startsWith(PREFIXE_MEMBRE)).map((c) => c.slice(PREFIXE_MEMBRE.length));
  if (idsMembres.some((id) => !estUuid(id))) return null;
  if (idsMembres.length) {
    const actifs = await db()
      .select({ id: compte.id })
      .from(membre)
      .innerJoin(compte, eq(compte.id, membre.compteId))
      .where(and(eq(membre.groupeId, groupeId), inArray(compte.id, idsMembres), isNull(compte.desactiveLe)));
    if (actifs.length !== new Set(idsMembres).size) return null;
  }
  const candidats = await candidatsParCles(cles);
  return candidats.length === cles.length ? candidats : null;
}
