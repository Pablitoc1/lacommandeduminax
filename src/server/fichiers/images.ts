import "server-only";
import sharp from "sharp";
import { cheminAbsolu } from "./stockage";

/**
 * Photos : tournées dans le bon sens, réduites (1600 px, vignette 480 px), converties en WebP,
 * sans aucune donnée cachée (position GPS, appareil…). Jamais refusées pour leur taille.
 */
const GRANDE = 1600;
const VIGNETTE = 480;

// Une seule réduction à la fois et un seul fil par image : la mémoire du serveur reste sous contrôle.
sharp.concurrency(1);
let file: Promise<unknown> = Promise.resolve();
function unAUneFois<T>(travail: () => Promise<T>): Promise<T> {
  const suite = file.then(travail, travail);
  file = suite.catch(() => undefined);
  return suite;
}

export type PhotoReduite = { largeur: number; hauteur: number; taille: number };

/** Réduit `source` (un fichier du dossier) en `grande` et `vignette` (WebP). Lève une erreur si ce n'est pas une image lisible. */
export function reduirePhoto(source: string, grande: string, vignette: string): Promise<PhotoReduite> {
  return unAUneFois(async () => {
    const entree = () => sharp(cheminAbsolu(source), { failOn: "error", animated: false }).rotate();
    const info = await entree()
      .resize({ width: GRANDE, height: GRANDE, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 80 })
      .toFile(cheminAbsolu(grande));
    await entree()
      .resize({ width: VIGNETTE, height: VIGNETTE, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 72 })
      .toFile(cheminAbsolu(vignette));
    return { largeur: info.width, hauteur: info.height, taille: info.size };
  });
}

/** Vignette WebP à partir d'une image déjà en mémoire (image d'attente d'une vidéo). */
export function vignetteDepuis(image: Buffer, vignette: string): Promise<void> {
  return unAUneFois(async () => {
    await sharp(image, { failOn: "error" })
      .resize({ width: VIGNETTE, height: VIGNETTE, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 72 })
      .toFile(cheminAbsolu(vignette));
  });
}
