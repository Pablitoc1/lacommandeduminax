import "server-only";
import { adresse, annee, lireJson, texte } from "../http";
import type { Fiche, Source } from "../types";

/**
 * YouTube (vidéos et chaînes), demandé par le PO le 17/12 pour « Culture & internet ».
 * API YouTube Data v3, appelée par notre serveur seulement, avec la clé YOUTUBE_CLE (jamais envoyée au navigateur).
 * Éteint tant que la clé n'est pas sur le serveur.
 *
 * Conditions de YouTube (Developer Policies) :
 * - miniatures relayées telles quelles par notre serveur, jamais gardées ni retouchées (voir adresses.ts) ;
 * - titres et miniatures gardés en base au plus 30 jours sans être relus : `rafraichirYoutube` les relit ;
 * - lien vers les conditions de YouTube à côté des résultats (`site`).
 *
 * Quota gratuit : 10 000 unités par jour ; une recherche coûte 100 unités, une relecture par identifiant 1.
 * Une seule recherche sert les vidéos et les chaînes, et le quota de http.ts reste en dessous de la limite.
 */

const API = "https://www.googleapis.com/youtube/v3";

type Miniatures = { default?: { url?: string }; medium?: { url?: string }; high?: { url?: string } };
type Extrait = { title?: string; channelTitle?: string; publishedAt?: string; thumbnails?: Miniatures };
type Element = { id?: string | { kind?: string; videoId?: string; channelId?: string }; snippet?: Extrait };

/** Les titres de la recherche arrivent avec des entités HTML (« &#39; », « &amp; »). */
export function decoderEntites(t: string): string {
  return t.replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (tout, e: string) => {
    const nommees: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
    if (nommees[e.toLowerCase()]) return nommees[e.toLowerCase()];
    const code = e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
    return Number.isFinite(code) && code > 0 && code < 0x110000 ? String.fromCodePoint(code) : tout;
  });
}

const titreDe = (x: unknown) => (typeof x === "string" ? texte(decoderEntites(x)) : null);

/** Vidéo : la miniature 16:9 sans bandes noires (medium) ; chaîne : l'avatar le plus net. */
function miniature(m: Miniatures | undefined, type: "video" | "chaine"): string | null {
  return adresse(type === "video" ? (m?.medium?.url ?? m?.high?.url ?? m?.default?.url) : (m?.high?.url ?? m?.medium?.url ?? m?.default?.url));
}

export const ID_VIDEO = /^[A-Za-z0-9_-]{11}$/;
export const ID_CHAINE = /^UC[A-Za-z0-9_-]{22}$/;

export function ficheYoutube(x: Element): Fiche | null {
  const s = x.snippet;
  const titre = titreDe(s?.title);
  if (!titre) return null;
  const id = x.id;
  const videoId = typeof id === "string" ? (ID_VIDEO.test(id) ? id : null) : id?.kind === "youtube#video" ? id.videoId : null;
  const chaineId = typeof id === "string" ? (ID_CHAINE.test(id) ? id : null) : id?.kind === "youtube#channel" ? id.channelId : null;
  if (videoId && ID_VIDEO.test(videoId)) {
    return {
      cle: `youtube:video:${videoId}`,
      source: "youtube",
      type: "video",
      titre,
      sousTitre: titreDe(s?.channelTitle),
      annee: annee(s?.publishedAt),
      image: miniature(s?.thumbnails, "video"),
      url: `https://www.youtube.com/watch?v=${videoId}`,
      aUnExtrait: false,
    };
  }
  if (chaineId && ID_CHAINE.test(chaineId)) {
    return {
      cle: `youtube:chaine:${chaineId}`,
      source: "youtube",
      type: "chaine",
      titre,
      // Sans ce mot, la carte d'une chaîne ressemble à celle d'une vidéo.
      sousTitre: "Chaîne",
      annee: null,
      image: miniature(s?.thumbnails, "chaine"),
      url: `https://www.youtube.com/channel/${chaineId}`,
      aUnExtrait: false,
    };
  }
  return null;
}

/** Ce qu'un lien YouTube collé désigne (vidéo, Short, chaîne par identifiant ou par @pseudo), sinon null. */
export function lireLienYoutube(brut: string): { video: string } | { chaine: string } | { pseudo: string } | null {
  let u: URL;
  try {
    u = new URL(/^https?:\/\//i.test(brut.trim()) ? brut.trim() : `https://${brut.trim()}`);
  } catch {
    return null;
  }
  const hote = u.hostname.toLowerCase().replace(/^(www|m|music)\./, "");
  const morceaux = u.pathname.split("/").filter(Boolean);
  if (hote === "youtu.be") return morceaux[0] && ID_VIDEO.test(morceaux[0]) ? { video: morceaux[0] } : null;
  if (hote !== "youtube.com") return null;
  const v = u.searchParams.get("v");
  if (morceaux[0] === "watch" && v && ID_VIDEO.test(v)) return { video: v };
  if ((morceaux[0] === "shorts" || morceaux[0] === "live" || morceaux[0] === "embed") && morceaux[1] && ID_VIDEO.test(morceaux[1])) return { video: morceaux[1] };
  if (morceaux[0] === "channel" && morceaux[1] && ID_CHAINE.test(morceaux[1])) return { chaine: morceaux[1] };
  if (morceaux[0]?.startsWith("@") && /^@[\w.-]{3,30}$/.test(morceaux[0])) return { pseudo: morceaux[0] };
  return null;
}

/** La clé part dans un en-tête, jamais dans l'adresse (qui peut finir dans des journaux). */
const avecCle = () => ({ headers: { "X-Goog-Api-Key": process.env.YOUTUBE_CLE ?? "" } });

async function videos(ids: string[]): Promise<Fiche[]> {
  const r = await lireJson<{ items?: Element[] }>("youtube", `${API}/videos?part=snippet&id=${ids.join(",")}`, avecCle());
  return (r.items ?? []).flatMap((x) => ficheYoutube(x) ?? []);
}

async function chaines(ids: string[]): Promise<Fiche[]> {
  const r = await lireJson<{ items?: Element[] }>("youtube", `${API}/channels?part=snippet&id=${ids.join(",")}`, avecCle());
  return (r.items ?? []).flatMap((x) => ficheYoutube(x) ?? []);
}

/** Une recherche partagée par les vidéos et les chaînes (une seule requête à 100 unités pour les deux). */
const enVol = new Map<string, Promise<Fiche[]>>();
function rechercher(recherche: string): Promise<Fiche[]> {
  let p = enVol.get(recherche);
  if (!p) {
    p = (async () => {
      const lien = lireLienYoutube(recherche);
      if (lien) {
        if ("video" in lien) return videos([lien.video]);
        if ("chaine" in lien) return chaines([lien.chaine]);
        const r = await lireJson<{ items?: Element[] }>("youtube", `${API}/channels?part=snippet&forHandle=${encodeURIComponent(lien.pseudo)}`, avecCle());
        return (r.items ?? []).flatMap((x) => ficheYoutube(x) ?? []);
      }
      if (recherche.length < 3) return [];
      const r = await lireJson<{ items?: Element[] }>(
        "youtube",
        `${API}/search?part=snippet&type=video,channel&maxResults=12&regionCode=FR&relevanceLanguage=fr&q=${encodeURIComponent(recherche)}`,
        avecCle(),
      );
      return (r.items ?? []).flatMap((x) => ficheYoutube(x) ?? []);
    })().finally(() => setTimeout(() => enVol.delete(recherche), 1000).unref?.());
    enVol.set(recherche, p);
  }
  return p;
}

export const youtube: Source = {
  nom: "youtube",
  libelle: "YouTube",
  // Les conditions de YouTube demandent un lien vers leurs conditions d'utilisation à côté des résultats.
  site: "https://www.youtube.com/t/terms",
  mention: null,
  types: ["video", "chaine"],
  formeId: /^[A-Za-z0-9_-]{11,24}$/,
  actif: () => Boolean(process.env.YOUTUBE_CLE),
  async chercher(type, recherche, limite) {
    if (type !== "video" && type !== "chaine") return [];
    return (await rechercher(recherche)).filter((f) => f.type === type).slice(0, limite);
  },
  async parId(type, id) {
    if (type === "video" && ID_VIDEO.test(id)) return (await videos([id]))[0] ?? null;
    if (type === "chaine" && ID_CHAINE.test(id)) return (await chaines([id]))[0] ?? null;
    return null;
  },
};

/** Relit d'un coup (1 unité par lot de 50) des vidéos et chaînes déjà enregistrées. Absentes : supprimées ou privées. */
export async function relireYoutube(cles: string[]): Promise<Map<string, Fiche | null>> {
  const ids = { video: [] as string[], chaine: [] as string[] };
  for (const c of cles) {
    const [, type, id] = c.split(":");
    if (type === "video" && ID_VIDEO.test(id)) ids.video.push(id);
    else if (type === "chaine" && ID_CHAINE.test(id)) ids.chaine.push(id);
  }
  const lots: Promise<Fiche[]>[] = [];
  for (let i = 0; i < ids.video.length; i += 50) lots.push(videos(ids.video.slice(i, i + 50)));
  for (let i = 0; i < ids.chaine.length; i += 50) lots.push(chaines(ids.chaine.slice(i, i + 50)));
  const lues = (await Promise.all(lots)).flat();
  const resultat = new Map<string, Fiche | null>(cles.map((c) => [c, null]));
  for (const f of lues) resultat.set(f.cle, f);
  return resultat;
}
