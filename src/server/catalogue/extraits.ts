import "server-only";
import { eq } from "drizzle-orm";
import { oeuvre } from "../../../db/schema";
import { db } from "../db";
import { agentUtilisateur, lireJson, texte } from "./http";
import { cataloguesCoupes, meilleureFiche, normaliserRecherche } from "./service";
import { deezer } from "./sources/deezer";

/**
 * Extraits musicaux de 30 secondes (Deezer), toujours relayés par notre serveur : le navigateur ne contacte
 * jamais Deezer, et le son n'est jamais écrit sur notre disque (conditions de Deezer : pas de stockage).
 * - un son : son propre extrait ;
 * - un album : l'extrait de son titre le plus écouté ;
 * - un artiste : l'extrait de son titre le plus connu (le « top » de l'artiste).
 * Une suggestion de l'équipe (« manuel:son:… ») est rattachée à sa fiche Deezer : par son lien Deezer s'il est connu,
 * sinon par une recherche sur son titre (comme pour son image).
 * Seule l'adresse de l'extrait est gardée quelques minutes en mémoire (elle est signée et expire chez Deezer).
 */

const API = "https://api.deezer.com";
const DUREE_ADRESSE = 10 * 60 * 1000;
const TAILLE_MAX = 3 * 1024 * 1024;

export type InfosExtrait = { titre: string; artiste: string | null };
type Trouve = InfosExtrait & { adresse: string; expire: number };

const memoire = new Map<string, Trouve>();

export function viderExtraits(): void {
  memoire.clear();
  rattachees.clear();
}

/** La clé d'une œuvre Deezer qui a un extrait (« deezer:son:3135556 »), découpée ; sinon null. */
export function decouperCle(cle: string | null | undefined): { genre: "son" | "album" | "artiste"; id: string } | null {
  const m = /^deezer:(son|album|artiste):(\d{1,15})$/.exec(cle ?? "");
  return m ? { genre: m[1] as "son" | "album" | "artiste", id: m[2] } : null;
}

const GENRE_LIEN = { track: "son", album: "album", artist: "artiste" } as const;

/** La clé Deezer tirée d'un lien deezer.com (« https://www.deezer.com/fr/track/3135556 »), sinon null. */
export function cleDepuisLien(lien: string | null | undefined): string | null {
  const m = /^https:\/\/www\.deezer\.com\/(?:[a-z]{2}\/)?(track|album|artist)\/(\d{1,15})(?:[/?#]|$)/.exec(lien ?? "");
  return m ? `deezer:${GENRE_LIEN[m[1] as keyof typeof GENRE_LIEN]}:${m[2]}` : null;
}

const rattachees = new Map<string, string | null>();

/** La clé Deezer d'une œuvre musicale de notre catalogue qui n'en a pas (suggestion de l'équipe), sinon null. */
async function rattacher(cle: string): Promise<string | null> {
  if (rattachees.has(cle)) return rattachees.get(cle)!;
  if (!/^manuel:(son|album|artiste):/.test(cle)) return null;
  const [o] = await db().select({ type: oeuvre.type, titre: oeuvre.titre, sousTitre: oeuvre.sousTitre, annee: oeuvre.annee, url: oeuvre.url }).from(oeuvre).where(eq(oeuvre.cle, cle)).limit(1);
  if (!o || (o.type !== "son" && o.type !== "album" && o.type !== "artiste")) return null;
  let trouvee = cleDepuisLien(o.url);
  if (!trouvee) {
    const recherche = o.sousTitre && o.type !== "artiste" ? `${o.titre} ${o.sousTitre}` : o.titre;
    trouvee = meilleureFiche(o.titre, o.annee, await deezer.chercher(o.type, normaliserRecherche(recherche), 8))?.cle ?? null;
  }
  rattachees.set(cle, trouvee);
  while (rattachees.size > 2000) rattachees.delete(rattachees.keys().next().value!);
  return trouvee;
}

/** Seuls les serveurs d'extraits de Deezer, en https, sans port ni identifiants. */
export function adresseExtraitAcceptee(brute: unknown): string | null {
  if (typeof brute !== "string" || !brute || brute.length > 1000) return null;
  try {
    const u = new URL(brute);
    if (u.protocol !== "https:" || u.port || u.username || u.password) return null;
    if (!/^(cdnt-preview|cdns-preview-[a-z0-9])\.dzcdn\.net$/.test(u.hostname)) return null;
    return u.toString();
  } catch {
    return null;
  }
}

type TitreDeezer = { title?: string; preview?: string; rank?: number; artist?: { name?: string } };

function versTrouve(t: TitreDeezer | undefined): Trouve | null {
  const adresse = adresseExtraitAcceptee(t?.preview);
  const titre = texte(t?.title);
  if (!adresse || !titre) return null;
  return { adresse, titre, artiste: texte(t?.artist?.name), expire: Date.now() + DUREE_ADRESSE };
}

/** Trouve l'extrait d'une œuvre musicale (adresse, titre, artiste). null si Deezer n'en a pas. */
export async function trouverExtrait(cle: string): Promise<Trouve | null> {
  if (cataloguesCoupes()) return null;
  const directe = decouperCle(cle) ? cle : await rattacher(cle);
  const parties = decouperCle(directe);
  if (!directe || !parties) return null;
  cle = directe;
  const deja = memoire.get(cle);
  if (deja && deja.expire > Date.now()) return deja;

  let trouve: Trouve | null = null;
  if (parties.genre === "son") {
    trouve = versTrouve(await lireJson<TitreDeezer>("deezer", `${API}/track/${parties.id}`));
  } else if (parties.genre === "artiste") {
    const r = await lireJson<{ data?: TitreDeezer[] }>("deezer", `${API}/artist/${parties.id}/top?limit=3`);
    trouve = (r.data ?? []).map(versTrouve).find(Boolean) ?? null;
  } else {
    const r = await lireJson<{ data?: TitreDeezer[] }>("deezer", `${API}/album/${parties.id}/tracks?limit=50`);
    const titres = [...(r.data ?? [])].sort((a, b) => (b.rank ?? 0) - (a.rank ?? 0));
    trouve = titres.map(versTrouve).find(Boolean) ?? null;
  }
  if (trouve) {
    memoire.set(cle, trouve);
    while (memoire.size > 2000) memoire.delete(memoire.keys().next().value!);
  }
  return trouve;
}

/**
 * Le son, relayé tel quel depuis Deezer (avec la plage demandée par le navigateur : Safari en a besoin).
 * Rien n'est gardé : le flux passe directement de Deezer au navigateur.
 */
export async function relayerExtrait(adresse: string, plage: string | null): Promise<Response | null> {
  const u = adresseExtraitAcceptee(adresse);
  if (!u) return null;
  const entetes: Record<string, string> = { Accept: "audio/mpeg", "User-Agent": agentUtilisateur() };
  if (plage && /^bytes=\d*-\d*$/.test(plage)) entetes.Range = plage;
  let r: Response;
  try {
    r = await fetch(u, { redirect: "error", credentials: "omit", signal: AbortSignal.timeout(8000), headers: entetes });
  } catch {
    return null;
  }
  const mime = (r.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
  if (!(r.ok || r.status === 206) || !/^audio\/(mpeg|mp3|mp4|aac)$/.test(mime) || Number(r.headers.get("content-length") ?? 0) > TAILLE_MAX) {
    await r.body?.cancel();
    return null;
  }
  const sortie = new Headers({
    "Content-Type": mime,
    "Accept-Ranges": "bytes",
    // Gardé par le navigateur de la personne quelques minutes, jamais sur notre serveur.
    "Cache-Control": "private, max-age=600",
    "X-Content-Type-Options": "nosniff",
    "Cross-Origin-Resource-Policy": "same-origin",
  });
  for (const nom of ["content-length", "content-range"]) {
    const v = r.headers.get(nom);
    if (v) sortie.set(nom, v);
  }
  return new Response(r.body, { status: r.status, headers: sortie });
}
