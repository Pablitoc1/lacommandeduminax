/**
 * Le portrait rond d'une figurine (public/bande/portraits/, fait par docs/design/comptoir/figurines/portraits.mjs).
 * Trois tailles : le navigateur prend la plus petite qui reste nette sur l'écran (Retina compris).
 * Le rond derrière est dessiné par le CSS (img.tl-tete, tierlist.css) ; la tête peut en dépasser par le haut.
 */
const TAILLES = [128, 256, 512] as const;

export function portrait(id: string): { src: string; srcSet: string } {
  return {
    src: `/bande/portraits/${id}-256.webp`,
    srcSet: TAILLES.map((t) => `/bande/portraits/${id}-${t}.webp ${t}w`).join(", "),
  };
}
