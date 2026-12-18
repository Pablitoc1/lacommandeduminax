import "server-only";
import { and, asc, count, desc, eq, gt, isNull, sql } from "drizzle-orm";
import { figurineActuelle, figurineDuNom } from "@/lib/bande";
import { lirePerso } from "@/lib/figurines";
import { TAILLE_CLASSEMENT, type ClassementCourse, type CourseFinie, type LigneCourse } from "@/lib/course-du-rat";
import { compte, scoreCourse } from "../../../db/schema";
import { prenomsBande } from "../bande";
import { db } from "../db";

/** La tête d'un compte : celle qu'il a choisie (ou faite dans l'atelier), sinon celle de son pseudo ; « base » et inconnu : pas de tête. */
function tete(choisie: string | null, identifiant: string): string | null {
  if (lirePerso(choisie)) return choisie;
  const p = prenomsBande();
  return figurineActuelle(p, choisie) ?? figurineDuNom(p, identifiant);
}

/** Garde la course si elle bat le record du compte. Rend true quand c'est un nouveau record. */
export async function enregistrer(compteId: string, c: CourseFinie): Promise<boolean> {
  const lignes = await db()
    .insert(scoreCourse)
    .values({ compteId, magot: c.magot, billets: c.billets, duree: c.duree })
    .onConflictDoUpdate({
      target: scoreCourse.compteId,
      set: { magot: c.magot, billets: c.billets, duree: c.duree, faitLe: new Date() },
      setWhere: sql`excluded.magot > ${scoreCourse.magot}`,
    })
    .returning({ magot: scoreCourse.magot });
  return lignes.length > 0;
}

/** Le classement : les meilleurs magots des comptes actifs, et ma ligne si j'ai couru. */
export async function classement(moiId: string | null): Promise<ClassementCourse> {
  const haut = await db()
    .select({ compteId: scoreCourse.compteId, magot: scoreCourse.magot, nom: compte.nomAffiche, figurine: compte.figurine, identifiant: compte.identifiant })
    .from(scoreCourse)
    .innerJoin(compte, eq(compte.id, scoreCourse.compteId))
    .where(isNull(compte.desactiveLe))
    .orderBy(desc(scoreCourse.magot), asc(scoreCourse.faitLe))
    .limit(TAILLE_CLASSEMENT);

  // À magot égal, même rang.
  const lignes: LigneCourse[] = [];
  haut.forEach((l, i) => {
    const avant = lignes[i - 1];
    const rang = avant && avant.magot === l.magot ? avant.rang : i + 1;
    lignes.push({ rang, nom: l.nom, figurine: tete(l.figurine, l.identifiant), magot: l.magot, toi: l.compteId === moiId });
  });

  let moi = lignes.find((l) => l.toi) ?? null;
  if (!moi && moiId) {
    const [m] = await db()
      .select({ magot: scoreCourse.magot, nom: compte.nomAffiche, figurine: compte.figurine, identifiant: compte.identifiant })
      .from(scoreCourse)
      .innerJoin(compte, eq(compte.id, scoreCourse.compteId))
      .where(eq(scoreCourse.compteId, moiId));
    if (m) {
      const [{ n }] = await db()
        .select({ n: count() })
        .from(scoreCourse)
        .innerJoin(compte, eq(compte.id, scoreCourse.compteId))
        .where(and(isNull(compte.desactiveLe), gt(scoreCourse.magot, m.magot)));
      moi = { rang: n + 1, nom: m.nom, figurine: tete(m.figurine, m.identifiant), magot: m.magot, toi: true };
    }
  }
  return { lignes, moi, connecte: moiId !== null };
}
