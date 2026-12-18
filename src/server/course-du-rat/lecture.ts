import "server-only";
import { connection } from "next/server";
import type { ClassementCourse } from "@/lib/course-du-rat";
import type { Resultat } from "@/lib/types";
import { enResultat, ErreurAcces } from "@/server/acces";
import { jetonDuCookie } from "@/server/auth/sessions";
import { modeSimulation } from "@/server/mode";
import { compteDepuisJeton, type CompteConnecte } from "@/server/session";
import * as service from "./service";

/** Le compte connecté, ou null : la course se joue aussi sans compte. */
export async function compteOuVisiteur(): Promise<CompteConnecte | null> {
  if (modeSimulation()) throw new ErreurAcces("INTROUVABLE", "Course du rat : lancer le site avec DONNEES=base.");
  const c = await compteDepuisJeton(await jetonDuCookie());
  return c && !c.desactive ? c : null;
}

/** Le classement de la course, visible sans compte. */
export async function classementCourse(): Promise<Resultat<ClassementCourse>> {
  await connection();
  return enResultat(async () => {
    const moi = await compteOuVisiteur();
    return service.classement(moi?.id ?? null);
  });
}
