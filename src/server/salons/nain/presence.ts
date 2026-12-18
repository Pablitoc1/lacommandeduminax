import "server-only";
import type { MembreEnLigne } from "@/lib/nain";

/**
 * Qui est sur le site en ce moment, pour « Défier » depuis l'accueil du nain. Chaque onglet d'un membre connecté
 * se signale toutes les 20 s (src/components/site/Defis.tsx) ; on ne garde que l'heure, en mémoire, rien en base.
 */
const EN_LIGNE_MS = 60_000;

type Vu = MembreEnLigne & { vuLe: number };
const CLE = Symbol.for("minax.presence");
type AvecPresence = typeof globalThis & { [CLE]?: Map<string, Vu> };
const vus = () => ((globalThis as AvecPresence)[CLE] ??= new Map());

export function signaler(m: MembreEnLigne, maintenant = Date.now()) {
  vus().set(m.id, { ...m, vuLe: maintenant });
  for (const [id, v] of vus()) if (maintenant - v.vuLe > 10 * EN_LIGNE_MS) vus().delete(id);
}

/** Les membres vus il y a moins d'une minute, sauf soi, les plus récents d'abord. */
export function enLigne(sauf: string, maintenant = Date.now()): MembreEnLigne[] {
  return [...vus().values()]
    .filter((v) => v.id !== sauf && maintenant - v.vuLe <= EN_LIGNE_MS)
    .sort((a, b) => b.vuLe - a.vuLe)
    .map(({ id, nom, figurine }) => ({ id, nom, figurine }));
}

export function membreEnLigne(id: string, maintenant = Date.now()): MembreEnLigne | null {
  const v = vus().get(id);
  return v && maintenant - v.vuLe <= EN_LIGNE_MS ? { id: v.id, nom: v.nom, figurine: v.figurine } : null;
}

/** Pour les tests. */
export function _oublierTout() {
  vus().clear();
}
