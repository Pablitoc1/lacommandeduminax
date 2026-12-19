"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AccueilJeu, SaisieCode, JaiUnCode } from "@/components/jeux/accueil";
import { Etapes } from "@/components/jeux/aide";
import { MAX_JOUEURS, MIN_JOUEURS } from "@/lib/balance";
import type { Resultat } from "@/lib/types";
import { MessageErreur } from "@/components/ui/Erreur";
import { DemoFile } from "./DemoFile";

const ETAPES = [
  { titre: "Une carte", detail: "et ses deux bouts, de 1 à 100." },
  { titre: "Ton ticket", detail: "secret. Touche pour le voir." },
  { titre: "Ta réponse", detail: "colle à ton numéro." },
  { titre: "La file", detail: "du plus petit au plus grand. Puis le comptoir appelle." },
];

/** L'accueil de La file : une manche se joue toute seule, puis « Créer un salon » ; le code reçu, replié en dessous. */
export function EntreeFile() {
  const router = useRouter();
  const [erreur, setErreur] = useState<string | null>(null);
  const [cree, setCree] = useState(false);

  async function creer() {
    setCree(true);
    try {
      const r = (await (await fetch("/api/file", { method: "POST" })).json()) as Resultat<{ code: string }>;
      if (r.ok) return router.push(`/jouer/${r.donnees.code}`);
      setErreur(r.message);
    } catch {
      setErreur("Réseau coupé. Réessaie.");
    }
    setCree(false);
  }
  const bouton = (
    <button type="button" className="bouton large" aria-busy={cree} disabled={cree} onClick={creer}>
      Créer un salon
    </button>
  );

  return (
    <AccueilJeu
      className="lf-accueil"
      titre="La file"
      phrase="En équipe. Sans dire son numéro."
      demo={<DemoFile />}
      aide={
        <>
          <Etapes etapes={ETAPES} />
          <p>
            {MIN_JOUEURS} à {MAX_JOUEURS} joueurs, à distance. Chaque Nul coûte une patience.
          </p>
          {bouton}
        </>
      }
      action={bouton}
      second={
        <>
          <JaiUnCode>{() => <SaisieCode />}</JaiUnCode>
          <MessageErreur texte={erreur} />
        </>
      }
    />
  );
}
