"use client";

import { useEffect } from "react";

/**
 * Où poser la scène du bas des pages (sapin, cadeaux…), selon la place qui reste sous le contenu :
 * - « fond » : la page tient dans l'écran avec la scène, elle se pose dans le vide du bas ;
 * - « cache » : la page tient dans l'écran mais pas la scène, on ne la montre pas (une page qui tient ne doit pas défiler) ;
 * - « pied » : la page défile déjà, la scène vient tout en bas et le contenu lui laisse sa place.
 * Rien hors période : la scène est alors cachée par la feuille de style.
 */
export function PlacerScene() {
  useEffect(() => {
    const scene = document.querySelector<HTMLElement>(".scene-saison");
    const main = document.querySelector<HTMLElement>("main");
    if (!scene || !main) return;
    const racine = document.documentElement;

    const placer = () => {
      if (!racine.dataset.periode) return;
      let bas = 0;
      for (const e of main.children) bas = Math.max(bas, e.getBoundingClientRect().bottom + scrollY);
      const menu = document.querySelector<HTMLElement>(".barre.fixe");
      const hautMenu = menu && menu.offsetParent !== null ? menu.offsetHeight : 0;
      // La page tient-elle dans l'écran sans la scène ? (En « pied », le bas de la page a grandi de la hauteur de la scène.)
      const tient = racine.scrollHeight - (racine.dataset.scene === "pied" ? scene.offsetHeight : 0) <= innerHeight;
      const place = !tient ? "pied" : bas + scene.offsetHeight + hautMenu + 16 <= innerHeight ? "fond" : "cache";
      if (racine.dataset.scene !== place) racine.dataset.scene = place;
    };

    const taille = new ResizeObserver(placer);
    const suivre = () => {
      taille.disconnect();
      taille.observe(main);
      for (const e of main.children) taille.observe(e);
      placer();
    };
    const enfants = new MutationObserver(suivre);
    enfants.observe(main, { childList: true });
    const periode = new MutationObserver(placer);
    periode.observe(racine, { attributes: true, attributeFilter: ["data-periode"] });
    addEventListener("resize", placer);
    suivre();
    return () => {
      taille.disconnect();
      enfants.disconnect();
      periode.disconnect();
      removeEventListener("resize", placer);
      delete racine.dataset.scene;
    };
  }, []);
  return null;
}
