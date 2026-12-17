import "server-only";
import type { TypeOeuvre } from "@/lib/types";
import { adresse, annee, lireJson, texte } from "../http";
import type { Fiche, Source } from "../types";

/**
 * Deezer (musique) : API publique, sans compte. Conditions : pas de stockage des images,
 * donc les pochettes sont relayées par notre serveur sans être gardées (voir images.ts).
 * Un artiste ou un album a toujours un extrait : celui de son titre le plus écouté (voir extraits.ts).
 */

const API = "https://api.deezer.com";
const CHEMIN: Partial<Record<TypeOeuvre, string>> = { artiste: "artist", album: "album", son: "track" };

type Artiste = { id?: number; name?: string; picture_big?: string; link?: string };
type Album = { id?: number; title?: string; cover_big?: string; link?: string; release_date?: string; artist?: Artiste };
type Titre = { id?: number; title?: string; link?: string; preview?: string; release_date?: string; artist?: Artiste; album?: Album };

export function ficheDeezer(type: TypeOeuvre, x: Artiste & Album & Titre): Fiche | null {
  if (typeof x.id !== "number") return null;
  if (type === "artiste") {
    const titre = texte(x.name);
    if (!titre) return null;
    return { cle: `deezer:artiste:${x.id}`, source: "deezer", type, titre, sousTitre: null, annee: null, image: adresse(x.picture_big), url: adresse(x.link), aUnExtrait: true };
  }
  const titre = texte(x.title);
  if (!titre) return null;
  const sousTitre = texte(x.artist?.name);
  if (type === "album") {
    return { cle: `deezer:album:${x.id}`, source: "deezer", type, titre, sousTitre, annee: annee(x.release_date), image: adresse(x.cover_big), url: adresse(x.link), aUnExtrait: true };
  }
  return {
    cle: `deezer:son:${x.id}`,
    source: "deezer",
    type: "son",
    titre,
    sousTitre,
    annee: annee(x.release_date ?? x.album?.release_date),
    image: adresse(x.album?.cover_big),
    url: adresse(x.link),
    aUnExtrait: Boolean(adresse(x.preview)),
  };
}

export const deezer: Source = {
  nom: "deezer",
  libelle: "Deezer",
  site: "https://www.deezer.com",
  mention: null,
  types: ["artiste", "album", "son"],
  formeId: /^\d{1,15}$/,
  actif: () => true,
  async chercher(type, recherche, limite) {
    const chemin = CHEMIN[type];
    if (!chemin) return [];
    const r = await lireJson<{ data?: unknown[] }>("deezer", `${API}/search/${chemin}?q=${encodeURIComponent(recherche)}&limit=${limite}`);
    return (Array.isArray(r.data) ? r.data : []).flatMap((x) => ficheDeezer(type, x as Titre) ?? []);
  },
  async parId(type, id) {
    const chemin = CHEMIN[type];
    if (!chemin) return null;
    const r = await lireJson<Titre & { error?: unknown }>("deezer", `${API}/${chemin}/${id}`);
    return r.error ? null : ficheDeezer(type, r);
  },
};
