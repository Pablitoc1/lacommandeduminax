"use client";

import { useEffect, useRef, useState } from "react";
import bande from "@/components/site/bande.json";
import { imageBande } from "@/lib/figurines";

/**
 * Sur les grands écrans, deux figurines de la bande regardent depuis les marges.
 * Deux nouvelles à chaque thème ; elles sautent de joie quand on ajoute un choix.
 * Rien n'est chargé sur téléphone ni sur un écran trop étroit pour avoir des marges.
 */
export function Spectateurs({ scene, choix }: { scene: number; choix: number }) {
  // Tiré au hasard quand l'écran est assez large : décide quelles figurines viennent, thème après thème.
  const [hasard, setHasard] = useState<number | null>(null);
  const [joie, setJoie] = useState(false);
  const avant = useRef(choix);

  useEffect(() => {
    const m = window.matchMedia("(min-width: 88rem)");
    const lire = () => setHasard((h) => (m.matches ? (h ?? Math.floor(Math.random() * 1000)) : null));
    lire();
    m.addEventListener("change", lire);
    return () => m.removeEventListener("change", lire);
  }, []);

  useEffect(() => {
    const plus = choix > avant.current;
    avant.current = choix;
    if (!plus) return;
    setJoie(true);
    const t = window.setTimeout(() => setJoie(false), 1000);
    return () => window.clearTimeout(t);
  }, [choix]);

  if (hasard === null) return null;
  const ids = bande.ids;
  const a = (hasard + scene * 2) % ids.length;
  const paire = [ids[a], ids[(a + 1 + ((hasard + scene * 5) % (ids.length - 1))) % ids.length]];
  return (
    <div className={`spectateurs${joie ? " joie" : ""}`} aria-hidden="true">
      {paire.map((id, i) => (
        <span key={`${scene}-${id}`} className={`spectateur ${i ? "droite" : "gauche"}`}>
          {/* eslint-disable-next-line @next/next/no-img-element -- petite image fixe servie par notre serveur */}
          <img src={imageBande(`/bande/danse/${id}.webp`)} alt="" />
          <i />
        </span>
      ))}
    </div>
  );
}
