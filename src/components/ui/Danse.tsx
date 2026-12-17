"use client";

import { useEffect, useState } from "react";
import bande from "@/components/site/bande.json";
import { imageBande } from "@/lib/figurines";

/**
 * Pendant un chargement : une figurine de la bande qui danse, une au hasard à chaque fois.
 * Elle n'apparaît qu'après un court instant : si tout arrive vite, rien ne clignote et aucune image n'est chargée.
 * `petite` : dans une liste ou à côté d'une recherche.
 */
export function Danse({ petite = false, delai = 200, libelle = "Chargement" }: { petite?: boolean; delai?: number; libelle?: string }) {
  const [id, setId] = useState<string | null>(null);
  useEffect(() => {
    const t = window.setTimeout(() => setId(bande.ids[Math.floor(Math.random() * bande.ids.length)]), delai);
    return () => window.clearTimeout(t);
  }, [delai]);
  return (
    <div className={`danse${petite ? " petite" : ""}`} role="status" aria-label={libelle}>
      {id && (
        <span className="danse-scene" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element -- petite image fixe servie par notre serveur */}
          <img src={imageBande(`/bande/danse/${id}.webp`)} alt="" className="danseur" />
          <i className="danse-ombre" />
        </span>
      )}
    </div>
  );
}
