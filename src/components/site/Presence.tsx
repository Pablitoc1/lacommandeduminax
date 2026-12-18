"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { INACTIVITE_MS, INTERVALLE_PRESENCE_MS, zoneDe } from "@/lib/activite";

/** Un visiteur sans compte : on réessaie au plus tard après un changement de page, pas avant 5 minutes. */
const ATTENTE_VISITEUR_MS = 5 * 60_000;

/**
 * Temps passé sur le site, pour les comptes (src/server/activite/). Ne dessine rien.
 * Coût pour la page : rien au chargement (premier envoi après une minute), puis un petit envoi par minute
 * tant que la page est visible et qu'on y fait quelque chose (sans geste depuis 10 minutes, on arrête de compter).
 * Les gestes ne font que noter l'heure, sans rien redessiner.
 */
export function Presence() {
  const chemin = usePathname();
  const changerZone = useRef<(chemin: string) => void>(null);

  useEffect(() => {
    const maintenant = () => Date.now();
    let zone = zoneDe(window.location.pathname);
    let zones: Record<string, number> = {};
    let debut: number | null = document.visibilityState === "visible" ? maintenant() : null;
    let activite = maintenant();
    let suivre = true;
    let reessaiApres = 0;

    /** Ajoute le temps écoulé depuis `debut` à la zone actuelle, sans dépasser 10 minutes après le dernier geste. */
    const compter = (t: number) => {
      if (debut !== null) {
        const fin = Math.min(t, activite + INACTIVITE_MS);
        if (fin > debut) zones[zone] = (zones[zone] ?? 0) + (fin - debut) / 1000;
      }
      debut = document.visibilityState === "visible" ? t : null;
    };

    const envoyer = () => {
      const t = maintenant();
      compter(t);
      const lot = zones;
      zones = {};
      if (!suivre) return;
      const arrondi = Object.fromEntries(Object.entries(lot).map(([z, s]) => [z, Math.round(s)]).filter(([, s]) => Number(s) > 0));
      if (!Object.keys(arrondi).length) return;
      fetch("/api/presence", { method: "POST", body: JSON.stringify({ zones: arrondi }), headers: { "Content-Type": "application/json" }, keepalive: true })
        .then((r) => r.json())
        .then((r: { suivre?: boolean }) => {
          if (r.suivre === false) {
            suivre = false;
            reessaiApres = maintenant() + ATTENTE_VISITEUR_MS;
          }
        })
        .catch(() => {});
    };

    const geste = () => {
      const t = maintenant();
      if (t - activite > INACTIVITE_MS) compter(t);
      activite = t;
    };
    const visibilite = () => {
      if (document.visibilityState === "visible") {
        activite = maintenant();
        debut = activite;
      } else envoyer();
    };

    changerZone.current = (c) => {
      compter(maintenant());
      zone = zoneDe(c);
      // Connecté entre-temps ? On réessaie (un envoi par changement de page au plus toutes les 5 minutes).
      if (!suivre && maintenant() > reessaiApres) suivre = true;
    };

    const options = { capture: true, passive: true } as const;
    const gestes = ["pointerdown", "keydown", "wheel", "scroll", "touchstart"] as const;
    for (const g of gestes) window.addEventListener(g, geste, options);
    document.addEventListener("visibilitychange", visibilite);
    window.addEventListener("pagehide", envoyer);
    const minuterie = setInterval(envoyer, INTERVALLE_PRESENCE_MS);
    return () => {
      clearInterval(minuterie);
      for (const g of gestes) window.removeEventListener(g, geste, options);
      document.removeEventListener("visibilitychange", visibilite);
      window.removeEventListener("pagehide", envoyer);
      changerZone.current = null;
    };
  }, []);

  useEffect(() => {
    changerZone.current?.(chemin);
  }, [chemin]);

  return null;
}
