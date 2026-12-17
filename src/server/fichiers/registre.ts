import "server-only";
import { and, asc, eq, inArray } from "drizzle-orm";
import type { Id } from "@/lib/types";
import { fichier } from "../../../db/schema";
import { db } from "../db";
import { modeSimulation } from "../mode";

/** Fiches des fichiers : dans la base, ou en mémoire pour la simulation (mêmes champs). */
export type LigneFichier = typeof fichier.$inferSelect;
export type NouvelleFiche = Omit<LigneFichier, "creeLe">;

type Registre = {
  ajouter(l: NouvelleFiche): Promise<void>;
  lire(ids: readonly Id[]): Promise<LigneFichier[]>;
  modifier(id: Id, champs: Partial<NouvelleFiche>): Promise<void>;
  enAttente(): Promise<LigneFichier[]>;
};

const estUuid = (x: string) => /^[0-9a-f-]{36}$/.test(x);

const base: Registre = {
  async ajouter(l) {
    await db().insert(fichier).values(l);
  },
  async lire(ids) {
    const valides = ids.filter(estUuid);
    return valides.length ? db().select().from(fichier).where(inArray(fichier.id, valides)) : [];
  },
  async modifier(id, champs) {
    await db().update(fichier).set(champs).where(eq(fichier.id, id));
  },
  async enAttente() {
    return db()
      .select()
      .from(fichier)
      .where(and(eq(fichier.pret, false), eq(fichier.echoue, false)))
      .orderBy(asc(fichier.creeLe));
  },
};

const CLE = Symbol.for("minax.fichiers.simulation");
const memoire = (): Map<Id, LigneFichier> => {
  const g = globalThis as typeof globalThis & { [CLE]?: Map<Id, LigneFichier> };
  return (g[CLE] ??= new Map());
};

const simulation: Registre = {
  async ajouter(l) {
    memoire().set(l.id, { ...l, creeLe: new Date() });
  },
  async lire(ids) {
    return ids.flatMap((id) => memoire().get(id) ?? []);
  },
  async modifier(id, champs) {
    const l = memoire().get(id);
    if (l) memoire().set(id, { ...l, ...champs });
  },
  async enAttente() {
    return [...memoire().values()].filter((l) => !l.pret && !l.echoue);
  },
};

/** Simulation seulement : la fiche en mémoire, lue sans attendre (pour le moteur de simulation). */
export function ficheSimulee(id: Id): LigneFichier | undefined {
  return memoire().get(id);
}

export const registre = (): Registre => (modeSimulation() ? simulation : base);
