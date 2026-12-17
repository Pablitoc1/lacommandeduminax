/**
 * Où revenir après une connexion ou une inscription : `?suite=/historique/…` dans l'adresse.
 * Un ami qui ouvre un lien reçu sur Discord retrouve sa page une fois connecté.
 * Seul un chemin de ce site est gardé : jamais un autre site, jamais les pages de compte.
 */
const BASE = "https://minax.invalid";
const PAGES_DE_COMPTE = ["/connexion", "/inscription", "/reinitialiser"];

export function cheminSuite(brut: unknown): string {
  if (typeof brut !== "string" || !brut.startsWith("/") || brut.length > 500) return "/";
  let url: URL;
  try {
    url = new URL(brut, BASE);
  } catch {
    return "/";
  }
  // Le navigateur lit « //site », « /\site » ou « /<tab>/site » comme un autre site : l'analyse le révèle.
  if (url.origin !== BASE) return "/";
  if (PAGES_DE_COMPTE.some((p) => url.pathname === p || url.pathname.startsWith(`${p}/`))) return "/";
  return `${url.pathname}${url.search}${url.hash}`;
}

/** `/connexion` ou `/inscription`, avec la page où revenir (rien si c'est l'accueil). */
export function lienAvecSuite(page: "/connexion" | "/inscription", suite: string): string {
  const chemin = cheminSuite(suite);
  return chemin === "/" ? page : `${page}?suite=${encodeURIComponent(chemin)}`;
}

/** Dans le navigateur, sur /connexion ou /inscription : la page où revenir, lue dans l'adresse au moment d'entrer. */
export function suiteDeLAdresse(): string {
  return cheminSuite(new URLSearchParams(window.location.search).get("suite"));
}
