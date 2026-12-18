"use client";

import { useSyncExternalStore } from "react";
import { Icone } from "@/components/ui/Icone";
import { APPARENCES, choisirApparence, lireApparence, suivreApparence, type Apparence } from "./apparence";

/** Un petit écran du comptoir, dessiné dans ses vraies couleurs : fond, carte, deux lignes, le bouton rouge. */
function Ecran({ theme }: { theme: "clair" | "sombre" }) {
  return (
    <span className={`vignette-ecran ${theme}`}>
      <b>
        <i />
        <i />
        <u />
      </b>
    </span>
  );
}

/** Automatique, Clair ou Sombre : trois vignettes qui montrent le résultat ; le choix s'applique tout de suite. */
export function ChoixApparence({ idTitre }: { idTitre: string }) {
  // Côté serveur, le choix est inconnu (il est sur l'appareil) : aucune vignette cochée avant l'arrivée de la page.
  const actuelle = useSyncExternalStore<Apparence | null>(suivreApparence, () => lireApparence(document.cookie), () => null);
  return (
    <div role="radiogroup" aria-labelledby={idTitre} className="choix-apparence">
      {APPARENCES.map(({ valeur, libelle }) => (
        <button key={valeur} type="button" role="radio" aria-checked={actuelle === valeur} className="vignette" onClick={() => choisirApparence(valeur)}>
          <span className="vignette-cadre" aria-hidden="true">
            {valeur === "sombre" ? <Ecran theme="sombre" /> : <Ecran theme="clair" />}
            {valeur === "auto" && <Ecran theme="sombre" />}
            {actuelle === valeur && (
              <span className="vignette-coche">
                <Icone nom="coche" />
              </span>
            )}
          </span>
          {libelle}
        </button>
      ))}
    </div>
  );
}
