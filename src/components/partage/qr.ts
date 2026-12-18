import "server-only";
import { renderSVG } from "uqr";

/** L'adresse publique du site (réglage du serveur), sinon celle de la production. */
export function adresseSite(): string {
  return (process.env.ORIGINE_SITE || "https://lacommandeduminax.com").replace(/\/$/, "");
}

const deja = new Map<string, string>();
/** Le code à scanner vers une adresse, en SVG, dessiné par notre serveur (bibliothèque uqr, sans service externe). */
export function codeQr(adresse: string): string {
  if (!deja.has(adresse)) {
    const svg = renderSVG(adresse, { border: 1, whiteColor: "#ffffff", blackColor: "#16191b", ecc: "M" })
      .replace("<svg ", '<svg role="img" aria-label="Code à scanner vers le site" ');
    deja.set(adresse, svg);
  }
  return deja.get(adresse)!;
}
