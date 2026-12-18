import "server-only";
import type { PaquetDTO } from "@/lib/types";
import { paquetPerso, paquetTous, sansSecrets } from "@/lib/cartes";
import { palmares } from "@/server/lecture/palmares";
import { recap } from "@/server/lecture/recap";

export type Demande = { tous: boolean; secrets: boolean };

/** `?tous=1` : le paquet de tout le monde (sinon le mien) ; `?secrets=1` : montrer mes réponses secrètes (sinon « Secret »). */
export function demandeDe(requete: Request): Demande {
  const q = new URL(requete.url).searchParams;
  return { tous: q.get("tous") === "1", secrets: q.get("secrets") === "1" };
}

/**
 * Le paquet à mettre en images, avec les mêmes droits que les pages : mon récap pour le compte connecté seul (`recap`),
 * celui de tout le monde une fois le palmarès publié (`palmares`, pas pendant le show). Sinon, le statut HTTP à renvoyer.
 */
export async function paquetAExporter(editionId: string, d: Demande): Promise<{ ok: true; paquet: PaquetDTO } | { ok: false; statut: number }> {
  const statutDe = (erreur: string) => (erreur === "NON_CONNECTE" ? 401 : erreur === "INTROUVABLE" ? 404 : 403);
  if (d.tous) {
    const p = await palmares(editionId);
    if (!p.ok) return { ok: false, statut: statutDe(p.erreur) };
    if (p.donnees.edition.phase !== "publiee") return { ok: false, statut: 403 };
    return { ok: true, paquet: paquetTous(p.donnees) };
  }
  const r = await recap(editionId);
  if (!r.ok) return { ok: false, statut: statutDe(r.erreur) };
  const paquet = paquetPerso(r.donnees);
  return { ok: true, paquet: d.secrets ? paquet : sansSecrets(paquet) };
}

/** Le début des noms de fichiers : « mon-recap-2026 », « tout-le-monde-2025 ». */
export function prefixe(p: PaquetDTO): string {
  return `${p.source === "tous" ? "tout-le-monde" : "mon-recap"}-${p.annee}`;
}

export function refus(statut: number): Response {
  return new Response(null, { status: statut, headers: { "Cache-Control": "no-store" } });
}

/** Mon récap : rien en cache. Tout le monde : en cache privé, revalidé (comme le palmarès). */
export function entetes(p: PaquetDTO, type: string, fichier: string, joint: boolean): Record<string, string> {
  return {
    "Content-Type": type,
    "Cache-Control": p.source === "tous" ? "private, no-cache" : "private, no-store",
    "Content-Disposition": `${joint ? "attachment" : "inline"}; filename="${fichier}"`,
    "X-Content-Type-Options": "nosniff",
  };
}
