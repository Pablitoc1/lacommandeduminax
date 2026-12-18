"use server";

import { z } from "zod";
import { scorePlausible, type ClassementCourse } from "@/lib/course-du-rat";
import type { Resultat } from "@/lib/types";
import { enResultat, ErreurAcces, exigerSession } from "@/server/acces";
import { consommer } from "@/server/auth/limiteur";
import { verifier } from "@/server/schemas";
import * as service from "./service";

const entier = z.number().int().min(0).max(10_000_000);
const schemaCourse = z.object({ magot: entier, billets: entier, duree: entier }).strict();

/** Garder une course finie : un compte seulement (sans compte, le record reste sur l'appareil). */
export async function enregistrerCourse(course: { magot: number; billets: number; duree: number }): Promise<Resultat<{ record: boolean; classement: ClassementCourse }>> {
  const e = verifier(schemaCourse, course);
  if (!e.ok) return e;
  return enResultat(async () => {
    const moi = await exigerSession();
    if (!consommer(`course:${moi.id}`, 120, 3_600_000)) throw new ErreurAcces("TROP_DE_TENTATIVES", "Beaucoup de courses d'un coup. Réessaie dans un moment.");
    if (!scorePlausible(e.donnees)) throw new ErreurAcces("INVALIDE", "Ce score n'a pas l'air possible.");
    const record = await service.enregistrer(moi.id, e.donnees);
    return { record, classement: await service.classement(moi.id) };
  });
}
