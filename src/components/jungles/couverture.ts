import type { CSSProperties } from "react";

/**
 * Une couverture de remplacement quand une œuvre n'a pas d'affiche : un dégradé dont la teinte
 * vient du titre (toujours la même pour un même titre), et le titre écrit dessus.
 */
export function teinteDe(titre: string): CSSProperties {
  let h = 0;
  for (const c of titre) h = (h * 31 + c.charCodeAt(0)) | 0;
  return { "--teinte": Math.abs(h) % 360 } as CSSProperties;
}

/** La classe du titre écrit en gros au milieu de la couverture : plus il est long, plus il est petit. */
export function classeTitre(titre: string): string {
  const n = titre.trim().length;
  return `couverture-titre ${n <= 10 ? "court" : n <= 24 ? "moyen" : "long"}`;
}
