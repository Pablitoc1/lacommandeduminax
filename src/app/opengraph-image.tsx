import { imageSite, TAILLE, TYPE } from "@/server/apercu/rendu";
import { vitrine } from "@/server/lecture/edition";

/** L'image d'aperçu de tout le site quand on colle un lien (src/server/apercu/rendu.tsx). Les pages qui ont la leur la remplacent. */
export const alt = "La Commande du Minax : les figurines alignées sur le comptoir";
export const size = TAILLE;
export const contentType = TYPE;

export default async function Image() {
  return imageSite(await vitrine().catch(() => null));
}
