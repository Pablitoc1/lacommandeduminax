"use client";

import type { CSSProperties } from "react";
import { IconeTheme } from "@/components/ui/Icone";

export type Theme = { nom: string; numero: number; indices: number[] };

/**
 * La piste des thèmes, toujours en haut : on touche un thème pour y aller.
 * Chaque pastille montre l'avancement de son thème : elle se remplit par le bas comme un verre,
 * elle devient pleine (foncée) quand le thème est fini. Le thème en cours est entouré.
 */
export function Piste({
  themes,
  actuel,
  faitesDuTheme,
  onOuvrir,
}: {
  themes: Theme[];
  actuel: number;
  faitesDuTheme: (t: Theme) => number;
  onOuvrir: (t: Theme) => void;
}) {
  return (
    <ol className="piste" aria-label="Thèmes">
      {themes.map((t) => {
        const n = faitesDuTheme(t);
        const fini = n === t.indices.length;
        const etatTheme = `${t.numero === actuel ? "ici " : ""}${fini ? "fini" : n > 0 ? "commence" : ""}`;
        return (
          <li key={t.numero}>
            <button
              type="button"
              className={`theme-ic ${etatTheme}`}
              style={{ "--p": n / t.indices.length } as CSSProperties}
              aria-current={t.numero === actuel ? "step" : undefined}
              onClick={() => onOuvrir(t)}
              aria-label={`${t.nom} : ${fini ? "fini" : `${n} sur ${t.indices.length}`}`}
            >
              <IconeTheme nom={t.nom} />
            </button>
          </li>
        );
      })}
    </ol>
  );
}
