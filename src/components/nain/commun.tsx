"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { BoutonReglages } from "@/components/site/Reglages";
import { Icone } from "@/components/ui/Icone";
import type { GesteNain } from "@/lib/nain";
import type { Resultat } from "@/lib/types";

export type ReponseServeur = Resultat<{ moi?: string }>;
export type Agir = (g: GesteNain) => Promise<ReponseServeur>;
export type Decalage = React.RefObject<number>;

export async function envoyerNain(code: string, geste: GesteNain): Promise<ReponseServeur> {
  try {
    const r = await fetch(`/api/nain/${code}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(geste) });
    return (await r.json()) as ReponseServeur;
  } catch {
    return { ok: false, erreur: "INVALIDE", message: "Réseau coupé. Réessaie." };
  }
}

/** L'heure du serveur, rafraîchie tant que `actif` (chrono, compte à rebours). */
export function useMaintenant(actif: boolean, decalage: Decalage, pas = 100) {
  const [t, setT] = useState(() => Date.now() + decalage.current);
  useEffect(() => {
    if (!actif) return;
    const i = setInterval(() => setT(Date.now() + decalage.current), pas);
    return () => clearInterval(i);
  }, [actif, decalage, pas]);
  return t;
}

/** Les réglages (son, apparence) et quitter le duel, dans le coin : aux mêmes places sur tous les écrans du jeu. */
export function Coin({ agir }: { agir?: Agir }) {
  const router = useRouter();
  return (
    <span className="bl-coin">
      <BoutonReglages className="bl-rond" />
      <button
        type="button"
        className="bl-rond"
        aria-label="Quitter le duel"
        onClick={async () => {
          if (agir) await agir({ type: "quitter" });
          router.push("/jeux");
        }}
      >
        <Icone nom="sortie" />
      </button>
    </span>
  );
}

/** Le titre du jeu, le 5 dans un tampon rond comme les numéros d'édition. */
export function TitreNain({ petit }: { petit?: boolean }) {
  return (
    <h1 className="nn-titre" data-petit={petit ? "" : undefined}>
      <span>Le nain</span>
      <span className="nn-titre-bas">
        et les <span className="nn-tampon">5</span> questions
      </span>
    </h1>
  );
}

/** Les trois règles, en images : cinq questions, le chrono, les points de la vitesse. */
export function Regles({ temps }: { temps: number }) {
  return (
    <ul className="nn-regles">
      <li>
        <span className="nn-vis nn-vis-cinq" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
          <i />
        </span>
        <b>5 questions</b>
        <small>4 choix chacune</small>
      </li>
      <li>
        <span className="nn-vis nn-vis-chrono" aria-hidden="true">
          <span>{temps}</span>
        </span>
        <b>{temps} secondes</b>
        <small>au plus</small>
      </li>
      <li>
        <span className="nn-vis nn-vis-points" aria-hidden="true">
          <i />
          <i />
          <span>
            <em>{"1\u202f000"}</em>
            <em>500</em>
          </span>
        </span>
        <b>Juste et vite</b>
        <small>plus de points</small>
      </li>
    </ul>
  );
}

export const nombre = (n: number) => n.toLocaleString("fr-FR");
