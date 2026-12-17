"use client";

import { useSyncExternalStore } from "react";
import { APPARENCES, choisirApparence, lireApparence, suivreApparence, type Apparence } from "./apparence";

/** Clair, Sombre ou Automatique : trois pastilles, le choix s'applique tout de suite. */
export function ChoixApparence({ idTitre }: { idTitre: string }) {
  // Côté serveur, le choix est inconnu (il est sur l'appareil) : aucune pastille cochée avant l'arrivée de la page.
  const actuelle = useSyncExternalStore<Apparence | null>(suivreApparence, () => lireApparence(document.cookie), () => null);
  return (
    <div role="radiogroup" aria-labelledby={idTitre} className="choix">
      {APPARENCES.map(({ valeur, libelle }) => (
        <button
          key={valeur}
          type="button"
          role="radio"
          aria-checked={actuelle === valeur}
          className="pastille"
          onClick={() => choisirApparence(valeur)}
        >
          {libelle}
        </button>
      ))}
    </div>
  );
}
