/**
 * Les réglages du son, gardés sur l'appareil (comme l'apparence) : avec ou sans compte, rien sur le serveur.
 * Musique d'ambiance et effets se règlent à part : allumés ou coupés, et un volume chacun.
 */

export type ReglagesSon = { musique: boolean; volumeMusique: number; effets: boolean; volumeEffets: number };

export const REGLAGES_PAR_DEFAUT: ReglagesSon = { musique: true, volumeMusique: 0.5, effets: true, volumeEffets: 0.7 };

const CLE = "minax:son";
const EVENEMENT = "minax:son";

const borne = (v: unknown, defaut: number) => (typeof v === "number" && Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : defaut);

/** Relit un réglage gardé ; toute valeur abîmée reprend sa valeur par défaut. */
export function lireReglages(brut: string | null): ReglagesSon {
  let r: Partial<ReglagesSon> = {};
  try {
    r = (JSON.parse(brut ?? "null") as Partial<ReglagesSon> | null) ?? {};
  } catch {
    /* illisible : réglages par défaut */
  }
  const d = REGLAGES_PAR_DEFAUT;
  return {
    musique: typeof r.musique === "boolean" ? r.musique : d.musique,
    volumeMusique: borne(r.volumeMusique, d.volumeMusique),
    effets: typeof r.effets === "boolean" ? r.effets : d.effets,
    volumeEffets: borne(r.volumeEffets, d.volumeEffets),
  };
}

let cache: ReglagesSon | null = null;

export function reglages(): ReglagesSon {
  if (cache) return cache;
  try {
    cache = lireReglages(localStorage.getItem(CLE));
  } catch {
    cache = { ...REGLAGES_PAR_DEFAUT };
  }
  return cache;
}

export function changerReglages(suite: Partial<ReglagesSon>) {
  cache = lireReglages(JSON.stringify({ ...reglages(), ...suite }));
  try {
    localStorage.setItem(CLE, JSON.stringify(cache));
  } catch {
    /* navigation privée : le réglage vaut pour cette page seulement */
  }
  window.dispatchEvent(new Event(EVENEMENT));
}

/** Pour useSyncExternalStore : prévient quand un réglage change (ici, dans un autre onglet ou un autre panneau). */
export function suivreReglages(rappel: () => void) {
  const autreOnglet = (e: StorageEvent) => {
    if (e.key !== CLE) return;
    cache = null;
    rappel();
  };
  window.addEventListener(EVENEMENT, rappel);
  window.addEventListener("storage", autreOnglet);
  return () => {
    window.removeEventListener(EVENEMENT, rappel);
    window.removeEventListener("storage", autreOnglet);
  };
}

/** Tout est coupé : l'icône du haut le montre. */
export const toutCoupe = (r: ReglagesSon) => (!r.musique || r.volumeMusique === 0) && (!r.effets || r.volumeEffets === 0);
