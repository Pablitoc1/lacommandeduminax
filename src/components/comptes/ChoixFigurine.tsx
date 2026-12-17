"use client";

import { FIGURINE_BASE, FIGURINES } from "@/lib/figurines";
import { nomRole } from "@/lib/bande";
import { Avatar } from "@/components/ui/Avatar";

/** Toutes les figurines qu'on peut prendre : la base d'abord, puis la bande. Plusieurs comptes peuvent avoir la même. */
const TOUTES = [FIGURINE_BASE, ...FIGURINES];

/**
 * Choisir sa figurine. `noms` : rôle → prénom (variable du serveur), écrit sous chaque figurine ;
 * sans lui (inscription), la grille est serrée et le nom du rôle reste pour les lecteurs d'écran.
 */
export function ChoixFigurine({
  choisie,
  onChoisir,
  noms,
  desactive = false,
}: {
  choisie: string;
  onChoisir: (figurine: string) => void;
  noms?: Record<string, string>;
  desactive?: boolean;
}) {
  const nom = (f: string) => (f === FIGURINE_BASE ? "Base" : (noms?.[f] ?? nomRole(f)));
  return (
    <ul className={`figurines${noms ? "" : " serrees"}`} aria-label="Les figurines">
      {TOUTES.map((f) => (
        <li key={f}>
          <button
            type="button"
            className="figurine"
            aria-pressed={choisie === f}
            aria-label={noms ? undefined : nom(f)}
            onClick={() => onChoisir(f)}
            disabled={desactive}
          >
            <Avatar membre={{ figurine: f }} taille="xl" />
            {noms && <span className="truncate">{nom(f)}</span>}
          </button>
        </li>
      ))}
    </ul>
  );
}
