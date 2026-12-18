"use client";

import { useState, useTransition } from "react";
import type { Resultat } from "@/lib/types";
import { jouerEffet } from "@/components/son/effets";

/** Lance une action du contrat ; garde son erreur à afficher. La page se met à jour seule (refresh côté serveur). */
export function useAgir() {
  const [erreur, setErreur] = useState<string | null>(null);
  const [enCours, demarrer] = useTransition();
  const [quoi, setQuoi] = useState<string | null>(null);
  function agir<T>(nom: string, action: () => Promise<Resultat<T>>, ensuite?: (donnees: T) => void) {
    setErreur(null);
    setQuoi(nom);
    demarrer(async () => {
      const r = await action();
      if (r.ok) {
        jouerEffet("tampon"); // chaque geste du contrat est un coup de tampon sur le papier
        ensuite?.(r.donnees);
      } else setErreur(r.message);
    });
  }
  /** Le bouton qui tourne pendant son action. */
  const occupe = (nom: string) => (enCours && quoi === nom ? true : undefined);
  return { agir, erreur, enCours, occupe };
}
