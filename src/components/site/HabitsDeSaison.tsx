"use client";

import { useEffect } from "react";
import { habitDeSaison, suivrePeriode } from "./periode";

const PORTRAIT = /(\/bande\/portraits\/[a-z0-9]+?)(?:-noel)?-(128|256|512)\.webp/g;

/**
 * À Noël, les têtes des comptes portent le bonnet (le PO, 18/12) : partout où un portrait de figurine s'affiche
 * (public/bande/portraits/<id>-<taille>.webp), on prend sa version de saison (<id>-noel-<taille>.webp).
 * Le changement se fait une fois la page chargée et prise en main par React (sinon React verrait des adresses
 * qui ne sont pas les siennes), puis au fil des images ajoutées : les pages, le serveur
 * et le cache n'ont pas à connaître la date. Rien ne change hors période ou si le décor est coupé.
 */
export function HabitsDeSaison() {
  useEffect(() => {
    let habit = habitDeSaison();
    let porte = false; // des portraits ont déjà été changés : il faudra les rendre si le décor est coupé

    // Une image pas encore reprise par React (morceau de page qui arrive) : on y revient un peu plus tard.
    const enAttente = new Set<HTMLImageElement>();
    let relance = 0;
    let essais = 0;
    const reprendre = () => {
      relance = 0;
      const liste = [...enAttente];
      enAttente.clear();
      essais++;
      liste.forEach(habiller);
    };
    const habiller = (img: HTMLImageElement) => {
      if (habit && img.dataset.sansHabit !== undefined) return;
      if (essais < 30 && !Object.keys(img).some((k) => k.startsWith("__reactFiber"))) {
        enAttente.add(img);
        relance ||= window.setTimeout(reprendre, 300);
        return;
      }
      for (const attr of ["src", "srcset"] as const) {
        const v = img.getAttribute(attr);
        if (!v || !v.includes("/bande/portraits/")) continue;
        const neuf = v.replace(PORTRAIT, `$1${habit}-$2.webp`);
        if (neuf !== v) img.setAttribute(attr, neuf);
      }
    };
    const tout = (racine: ParentNode) => racine.querySelectorAll<HTMLImageElement>('img[src*="/bande/portraits/"]').forEach(habiller);

    const veille = new MutationObserver((changements) => {
      for (const c of changements) {
        if (c.type === "attributes") habiller(c.target as HTMLImageElement);
        else
          for (const n of c.addedNodes) {
            if (n instanceof HTMLImageElement) habiller(n);
            else if (n instanceof Element) tout(n);
          }
      }
    });
    const mettre = () => {
      veille.disconnect();
      if (!habit && !porte) return;
      porte = true;
      tout(document);
      if (habit) veille.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["src", "srcset"] });
    };
    // Un portrait de saison qui manque (une nouvelle figurine pas encore habillée) : on garde celui de tous les jours.
    const rate = (e: Event) => {
      const img = e.target;
      if (!(img instanceof HTMLImageElement) || !/\/bande\/portraits\/[a-z0-9]+-noel-/.test(img.src)) return;
      img.dataset.sansHabit = "";
      for (const attr of ["src", "srcset"] as const) {
        const v = img.getAttribute(attr);
        if (v) img.setAttribute(attr, v.replace(PORTRAIT, "$1-$2.webp"));
      }
    };
    document.addEventListener("error", rate, true);
    let attente = 0;
    const plusTard = () => {
      attente = typeof requestIdleCallback === "function" ? requestIdleCallback(mettre, { timeout: 600 }) : window.setTimeout(mettre, 200);
    };
    if (document.readyState === "complete") plusTard();
    else window.addEventListener("load", plusTard, { once: true });
    const arreter = suivrePeriode(() => {
      habit = habitDeSaison();
      mettre();
    });
    return () => {
      document.removeEventListener("error", rate, true);
      window.removeEventListener("load", plusTard);
      clearTimeout(relance);
      if (typeof cancelIdleCallback === "function") cancelIdleCallback(attente);
      clearTimeout(attente);
      arreter();
      veille.disconnect();
    };
  }, []);
  return null;
}
