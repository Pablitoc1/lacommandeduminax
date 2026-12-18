import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import type { CandidatDTO, MembreDTO } from "@/lib/types";
import { lirePerso, portraitFigurine, sansVersion } from "@/lib/figurines";
import { portraitPerso } from "@/server/figurine-perso";
import { imageAServir } from "@/server/catalogue/images";

/**
 * Les images posées sur les cartes, en PNG (data URL) pour le moteur d'image : les affiches du catalogue relayées par notre serveur,
 * les têtes et portraits des figurines de `public/`, et ceux des figurines faites dans l'atelier (en base). Rien n'est chargé ailleurs. Une même image n'est préparée qu'une fois par export.
 */
export type Images = {
  affiche: (c: CandidatDTO, largeur: number, hauteur: number) => Promise<string | null>;
  portrait: (m: MembreDTO, taille: number) => Promise<string | null>;
  tete: (figurine: string, taille: number) => Promise<string | null>;
};

/** Les têtes en pied des cartes de tout le monde, et sur le ticket. */
export const TETES = ["gobelin", "nain", "gorille", "chat", "parrain", "randonneur", "coureur", "ours", "durag"];

async function pngDePublic(fichier: string, largeur: number): Promise<string | null> {
  try {
    const brut = await readFile(path.join(process.cwd(), "public", fichier));
    const png = await sharp(brut).resize({ width: largeur }).png().toBuffer();
    return `data:image/png;base64,${png.toString("base64")}`;
  } catch {
    return null;
  }
}

/** Le portrait d'une figurine faite dans l'atelier, lu en base. */
async function pngDePerso(compteId: string, largeur: number): Promise<string | null> {
  try {
    const p = await portraitPerso(compteId, 512);
    if (!p) return null;
    const png = await sharp(Buffer.from(p.octets)).resize({ width: largeur }).png().toBuffer();
    return `data:image/png;base64,${png.toString("base64")}`;
  } catch {
    return null;
  }
}

async function afficheDe(c: CandidatDTO, largeur: number, hauteur: number): Promise<string | null> {
  if (c.genre !== "oeuvre" || !c.oeuvre.affiche) return null;
  try {
    const adresse = new URL(c.oeuvre.affiche.url, "http://local");
    if (adresse.pathname !== "/api/catalogue/image") return null;
    const image = await imageAServir(adresse.searchParams.get("u"));
    if (!image) return null;
    const png = await sharp(Buffer.from(image.octets)).resize({ width: largeur, height: hauteur, fit: "cover" }).png().toBuffer();
    return `data:image/png;base64,${png.toString("base64")}`;
  } catch {
    return null;
  }
}

export function images(): Images {
  const deja = new Map<string, Promise<string | null>>();
  const une = (cle: string, faire: () => Promise<string | null>) => {
    if (!deja.has(cle)) deja.set(cle, faire());
    return deja.get(cle)!;
  };
  return {
    affiche: (c, l, h) => une(`a ${c.cle} ${l} ${h}`, () => afficheDe(c, l, h)),
    portrait: (m, taille) => {
      const perso = lirePerso(m.figurine);
      if (perso) return une(`p ${m.figurine} ${taille}`, () => pngDePerso(perso.compteId, taille));
      const fichier = sansVersion(portraitFigurine(m.figurine, 256));
      if (!/^\/bande\/portraits\/[a-z]+-256\.webp$/.test(fichier)) return Promise.resolve(null);
      return une(`p ${fichier} ${taille}`, () => pngDePublic(fichier.slice(1), taille));
    },
    tete: (figurine, taille) => {
      if (!TETES.includes(figurine)) return Promise.resolve(null);
      return une(`t ${figurine} ${taille}`, () => pngDePublic(`bande/tetes/${figurine}.webp`, taille));
    },
  };
}

/** Les polices de l'image (Geologica et Bungee, OFL, en TTF : le moteur d'image ne lit pas le woff2). */
let polices: Promise<{ name: string; data: Buffer; weight: 400 | 600; style: "normal" }[]> | null = null;

export function policesCartes() {
  polices ??= Promise.all(
    (
      [
        ["Geologica", "geologica-400.ttf", 400],
        ["Geologica", "geologica-600.ttf", 600],
        ["Bungee", "bungee.ttf", 400],
      ] as const
    ).map(async ([name, fichier, weight]) => ({ name, data: await readFile(path.join(process.cwd(), "src/server/cartes/polices", fichier)), weight, style: "normal" as const })),
  ).catch((e: unknown) => {
    polices = null;
    throw e;
  });
  return polices;
}
