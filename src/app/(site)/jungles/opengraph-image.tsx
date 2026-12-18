import { imageJungles, TAILLE, TYPE } from "@/server/apercu/rendu";
import { vitrine } from "@/server/lecture/edition";

/** L'image d'aperçu d'un lien vers The Jungles : l'affiche jaune et l'étape en cours. */
export const alt = "The Jungles : l'affiche jaune et le gobelin";
export const size = TAILLE;
export const contentType = TYPE;

export default async function Image() {
  return imageJungles(await vitrine().catch(() => null));
}
