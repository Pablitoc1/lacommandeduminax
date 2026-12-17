/**
 * Le portrait d'une figurine : sa tête seule (public/bande/portraits/, fait par docs/design/comptoir/figurines/portraits.mjs).
 * Trois tailles : le navigateur prend la plus petite qui reste nette sur l'écran (Retina compris).
 * Le rond derrière est dessiné par le CSS (img.tl-tete, tierlist.css) ; la tête peut en dépasser.
 */
import { portraitFigurine } from "@/lib/figurines";

const TAILLES = [128, 256, 512] as const;

export function portrait(id: string): { src: string; srcSet: string } {
  return {
    src: portraitFigurine(id, 256),
    srcSet: TAILLES.map((t) => `${portraitFigurine(id, t)} ${t}w`).join(", "),
  };
}
