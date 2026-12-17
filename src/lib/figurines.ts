import type { ImageRef } from "./types";
import bande from "../components/site/bande.json";

/** Les figurines de la bande qu'on peut prendre comme photo de profil (une tête 3D par membre). */
export const FIGURINES: readonly string[] = bande.ids;

export function estFigurine(id: string): boolean {
  return FIGURINES.includes(id);
}

/** L'image d'une figurine, servie par notre serveur (`public/bande/figurines/`, 176 px). */
export function imageFigurine(id: string): ImageRef {
  const url = `/bande/figurines/${id}.webp`;
  return { url, urlVignette: url, largeur: 176, hauteur: 176 };
}
