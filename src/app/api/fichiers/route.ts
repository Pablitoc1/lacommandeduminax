import type { MediaRef, Resultat } from "@/lib/types";
import { enResultat } from "@/server/acces";
import { consommer } from "@/server/auth/limiteur";
import { origineAcceptee } from "@/server/auth/requete";
import { membreConnecte } from "@/server/fichiers/acces";
import { ENVOIS_PAR_HEURE, menageSiNecessaire, verifierPlace } from "@/server/fichiers/limites";
import { envoyer } from "@/server/fichiers/service";
import { TAILLE_MAX } from "@/server/fichiers/stockage";
import { echec } from "@/server/resultat";

/**
 * Envoi d'une photo ou d'une vidéo : le fichier est le corps brut de la requête
 * (`fetch("/api/fichiers", { method: "POST", body: fichier })`). Réponse : `Resultat<MediaRef>`.
 */
function repondre(r: Resultat<MediaRef>): Response {
  const statut = r.ok ? 200 : r.erreur === "NON_CONNECTE" ? 401 : r.erreur === "TROP_DE_TENTATIVES" ? 429 : r.erreur === "INTERDIT" ? 403 : 400;
  return Response.json(r, { status: statut, headers: { "Cache-Control": "no-store" } });
}

export async function POST(requete: Request): Promise<Response> {
  if (!origineAcceptee(requete.headers.get("origin"))) return repondre(echec("INTERDIT", "Requête refusée."));
  const r = await enResultat(async () => {
    const compteId = await membreConnecte();
    const annoncee = Number(requete.headers.get("content-length") ?? 0) || null;
    if (annoncee && annoncee > TAILLE_MAX) {
      return echec("FICHIER_REFUSE", `${TAILLE_MAX / 1024 / 1024} Mo au maximum par envoi.`);
    }
    if (!requete.body) return echec("INVALIDE", "Fichier manquant.");
    // Place sur le disque et quota du compte, avant de recevoir quoi que ce soit.
    const place = await verifierPlace(compteId, annoncee);
    if (!place.ok) return place;
    if (!consommer(`envoi:${compteId}`, ENVOIS_PAR_HEURE, 60 * 60_000)) return echec("TROP_DE_TENTATIVES", "Trop d'envois. Réessaie dans une heure.");
    const r = await envoyer(compteId, requete.body);
    menageSiNecessaire();
    return r;
  });
  return repondre(r.ok ? r.donnees : r);
}
