/** L'apparence du site : Clair, Sombre ou Automatique (suit le réglage de l'appareil). Par défaut, Automatique.
 *  Le choix est gardé dans un cookie de l'appareil (avec ou sans compte). Un petit script, dans le <head>,
 *  pose `data-theme` sur <html> avant le premier affichage : pas d'éclair blanc au chargement. */

export type Apparence = "clair" | "sombre" | "auto";
export type Theme = "clair" | "sombre";

export const APPARENCES: { valeur: Apparence; libelle: string }[] = [
  { valeur: "auto", libelle: "Automatique" },
  { valeur: "clair", libelle: "Clair" },
  { valeur: "sombre", libelle: "Sombre" },
];

export const NOM_COOKIE_APPARENCE = "apparence";
/** Couleur de la barre du navigateur au téléphone, la même que le fond du comptoir. */
export const COULEUR_BARRE: Record<Theme, string> = { clair: "#e4e8ea", sombre: "#14181a" };
const REQUETE_SOMBRE = "(prefers-color-scheme: dark)";

/** Le choix brut du cookie ; toute autre valeur vaut Automatique. */
export function lireApparence(cookie: string): Apparence {
  const m = cookie.match(/(?:^|;\s*)apparence=(clair|sombre|auto)(?:;|$)/);
  return m ? (m[1] as Apparence) : "auto";
}

/** Le thème affiché pour un choix, selon le réglage de l'appareil. */
export function themePour(apparence: Apparence, appareilSombre: boolean): Theme {
  if (apparence === "auto") return appareilSombre ? "sombre" : "clair";
  return apparence;
}

/** Applique un choix tout de suite et le garde deux ans sur cet appareil. */
export function choisirApparence(apparence: Apparence) {
  document.cookie = `${NOM_COOKIE_APPARENCE}=${apparence}; path=/; max-age=63072000; SameSite=Lax`;
  appliquer(apparence);
  window.dispatchEvent(new Event(EVENEMENT));
}

const EVENEMENT = "apparence";
/** Pour useSyncExternalStore : prévient quand le choix change (ici ou dans un autre réglage de la page). */
export function suivreApparence(rappel: () => void) {
  window.addEventListener(EVENEMENT, rappel);
  return () => window.removeEventListener(EVENEMENT, rappel);
}

export function appliquer(apparence: Apparence = lireApparence(document.cookie)) {
  const theme = themePour(apparence, matchMedia(REQUETE_SOMBRE).matches);
  const racine = document.documentElement;
  racine.dataset.theme = theme;
  racine.dataset.apparence = apparence;
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute("content", COULEUR_BARRE[theme]));
}

/** Le même calcul, en script autonome pour le <head> : il tourne avant React, et suit ensuite les changements
 *  du réglage de l'appareil (passage au mode sombre le soir, par exemple) tant que le choix est Automatique. */
export const SCRIPT_APPARENCE = `(function(){try{var d=document.documentElement,q=matchMedia(${JSON.stringify(REQUETE_SOMBRE)}),b=${JSON.stringify(COULEUR_BARRE)};function a(){var m=document.cookie.match(/(?:^|;\\s*)apparence=(clair|sombre|auto)(?:;|$)/),c=m?m[1]:"auto",t=c==="auto"?(q.matches?"sombre":"clair"):c;d.dataset.theme=t;d.dataset.apparence=c;var l=document.querySelectorAll('meta[name="theme-color"]');for(var i=0;i<l.length;i++)l[i].setAttribute("content",b[t])}a();q.addEventListener("change",a);document.addEventListener("DOMContentLoaded",a)}catch(e){}})()`;
