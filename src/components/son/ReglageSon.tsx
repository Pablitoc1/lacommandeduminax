"use client";

import { useSyncExternalStore } from "react";
import { jouerEffet } from "./effets";
import { changerReglages, reglages, suivreReglages, type ReglagesSon } from "./reglages";

/** Côté serveur, le réglage est inconnu (il est sur l'appareil). */
const useReglages = () => useSyncExternalStore<ReglagesSon | null>(suivreReglages, reglages, () => null);

/** Musique et effets : allumés ou coupés, et leur volume. Tout s'applique tout de suite. */
export function ReglageSon() {
  const r = useReglages();
  return (
    <div className="reglage-son">
      <Ligne
        libelle="Musique"
        allume={r?.musique ?? false}
        volume={r?.volumeMusique ?? 0}
        basculer={() => changerReglages({ musique: !reglages().musique })}
        regler={(v) => changerReglages({ volumeMusique: v, musique: v > 0 })}
      />
      <Ligne
        libelle="Effets"
        allume={r?.effets ?? false}
        volume={r?.volumeEffets ?? 0}
        basculer={() => {
          changerReglages({ effets: !reglages().effets });
          jouerEffet("valider");
        }}
        regler={(v) => changerReglages({ volumeEffets: v, effets: v > 0 })}
        essai={() => jouerEffet("sonnette")}
      />
    </div>
  );
}

function Ligne({ libelle, allume, volume, basculer, regler, essai }: { libelle: string; allume: boolean; volume: number; basculer: () => void; regler: (v: number) => void; essai?: () => void }) {
  const pourcent = Math.round(volume * 100);
  return (
    <div className="ligne-son" data-eteint={allume ? undefined : ""}>
      <button type="button" role="switch" aria-checked={allume} className="bascule" data-son="aucun" onClick={basculer}>
        {libelle}
        <i aria-hidden="true" />
      </button>
      <input
        type="range"
        min={0}
        max={100}
        step={5}
        value={allume ? pourcent : 0}
        aria-label={`Volume : ${libelle.toLowerCase()}`}
        aria-valuetext={`${allume ? pourcent : 0} %`}
        style={{ "--part": `${allume ? pourcent : 0}%` } as React.CSSProperties}
        onChange={(e) => regler(Number(e.target.value) / 100)}
        onPointerUp={essai}
        onKeyUp={essai}
      />
    </div>
  );
}
