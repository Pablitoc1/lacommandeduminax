import "server-only";
import { adresse, annee, lireJson, texte } from "../http";
import type { Fiche, Source } from "../types";

/** Steam (jeux) : recherche publique du magasin, sans compte. */

const MAGASIN = "https://store.steampowered.com";
const CDN = "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps";

/**
 * Nom des images d'un jeu chez Steam, de la plus adaptée (jaquette verticale) à la plus sûre.
 * Jamais la vignette 231 × 87 : trop petite, elle donne une affiche floue et coupée.
 */
export const IMAGES_STEAM = ["library_600x900.jpg", "library_600x900_2x.jpg", "header.jpg"] as const;

const API = "https://api.steampowered.com";
const RACINE_IMAGES = "https://shared.akamai.steamstatic.com/store_item_assets/";
const FORMAT_ADRESSE = /^steam\/apps\/\d{1,10}\/(?:[\w-]+\/)*\$\{FILENAME\}$/;
const NOM_IMAGE = /^(?:[\w-]+\/)*[\w.-]+\.(?:jpg|png|webp)$/;

/**
 * Les grandes images d'un jeu à leur vraie adresse, de la jaquette verticale à l'en-tête.
 * Les jeux récents (Hades II, Clair Obscur…) rangent leurs images dans des dossiers à part : seule l'API du magasin les donne.
 */
export async function imagesSteam(id: number): Promise<string[]> {
  const requete = { ids: [{ appid: id }], context: { language: "french", country_code: "FR" }, data_request: { include_assets: true } };
  const r = await lireJson<{ response?: { store_items?: { assets?: Record<string, unknown> }[] } }>(
    "steam",
    `${API}/IStoreBrowseService/GetItems/v1/?input_json=${encodeURIComponent(JSON.stringify(requete))}`,
  );
  const a = r.response?.store_items?.[0]?.assets;
  const format = typeof a?.asset_url_format === "string" ? a.asset_url_format.split("?")[0] : "";
  if (!a || !FORMAT_ADRESSE.test(format)) return [];
  return ["library_capsule_2x", "library_capsule", "header"].flatMap((k) => {
    const nom = a[k];
    return typeof nom === "string" && NOM_IMAGE.test(nom) ? [RACINE_IMAGES + format.replace("${FILENAME}", nom)] : [];
  });
}

/** La jaquette verticale, rangée dans le même dossier que l'image donnée par Steam. */
export function jaquetteSteam(id: number, imageConnue: unknown): string {
  const connue = adresse(imageConnue);
  if (connue) {
    const u = new URL(connue);
    u.search = "";
    u.pathname = u.pathname.replace(/[^/]+$/, IMAGES_STEAM[0]);
    return u.toString();
  }
  return `${CDN}/${id}/${IMAGES_STEAM[0]}`;
}

type Article = { id?: number; name?: string; type?: string; tiny_image?: string };

export function ficheSteam(x: Article): Fiche | null {
  const titre = texte(x.name);
  if (typeof x.id !== "number" || !titre || (x.type && x.type !== "app")) return null;
  return { cle: `steam:jeu:${x.id}`, source: "steam", type: "jeu", titre, sousTitre: null, annee: null, image: jaquetteSteam(x.id, x.tiny_image), url: `${MAGASIN}/app/${x.id}`, aUnExtrait: false };
}

export const steam: Source = {
  nom: "steam",
  libelle: "Steam",
  site: MAGASIN,
  mention: null,
  types: ["jeu"],
  formeId: /^\d{1,10}$/,
  actif: () => true,
  async chercher(type, recherche, limite) {
    if (type !== "jeu") return [];
    const r = await lireJson<{ items?: Article[] }>("steam", `${MAGASIN}/api/storesearch/?term=${encodeURIComponent(recherche)}&l=french&cc=FR`);
    return (r.items ?? []).flatMap((x) => ficheSteam(x) ?? []).slice(0, limite);
  },
  async parId(type, id) {
    if (type !== "jeu") return null;
    const r = await lireJson<Record<string, { success?: boolean; data?: { name?: string; type?: string; header_image?: string; release_date?: { date?: string } } }>>(
      "steam",
      `${MAGASIN}/api/appdetails?appids=${id}&l=french&cc=FR`,
    );
    const d = r[id];
    if (!d?.success || !d.data) return null;
    const fiche = ficheSteam({ id: Number(id), name: d.data.name, tiny_image: d.data.header_image });
    return fiche && { ...fiche, annee: annee(d.data.release_date?.date) };
  },
};
