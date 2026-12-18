import { randomInt } from "node:crypto";
import { LETTRES_CODE, LONGUEUR_CODE } from "@/lib/balance";

/**
 * Les codes de salon sont communs à tous les jeux en direct : un code tapé dans « Rejoindre » (écran Jeux)
 * mène à un seul salon, quel que soit le jeu. Chaque moteur déclare comment savoir si un code est pris.
 */
const CLE = Symbol.for("minax.salons.codes");
type AvecCodes = typeof globalThis & { [CLE]?: Map<string, (code: string) => boolean> };

const pris = () => ((globalThis as AvecCodes)[CLE] ??= new Map());

/** Un moteur de jeu déclare ses codes (le nom évite les doublons quand le module est rechargé). */
export function declarerCodes(jeu: string, existe: (code: string) => boolean) {
  pris().set(jeu, existe);
}

export const codePris = (code: string) => [...pris().values()].some((f) => f(code));

/** Un code libre pour tous les jeux, ou null après 50 essais. */
export function codeLibre(): string | null {
  for (let essai = 0; essai < 50; essai++) {
    let c = "";
    for (let i = 0; i < LONGUEUR_CODE; i++) c += LETTRES_CODE[randomInt(LETTRES_CODE.length)];
    if (!codePris(c)) return c;
  }
  return null;
}
