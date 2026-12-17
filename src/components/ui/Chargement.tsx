import { Danse } from "./Danse";

/** Ce qui s'affiche le temps que les données arrivent : une figurine de la bande qui danse. */
export function Chargement({ lignes = 3 }: { lignes?: number }) {
  return (
    <div className="chargement" style={{ minHeight: `${Math.max(2, lignes) * 4.5}rem` }} aria-busy="true">
      <Danse />
    </div>
  );
}
