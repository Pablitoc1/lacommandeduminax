"use client";

import { useState } from "react";
import { AccueilJeu, JaiUnCode, SaisieCode } from "@/components/jeux/accueil";
import { Etapes } from "@/components/jeux/aide";
import { MAX_JOUEURS, MIN_JOUEURS } from "@/lib/balance";
import { MessageErreur } from "@/components/ui/Erreur";
import { CreerSalon } from "./CreerSalon";
import { DemoBalance } from "./DemoBalance";

export const ETAPES_BALANCE = [
  { titre: "Une carte", detail: "et ses deux bouts. La cible est cachée entre les deux." },
  { titre: "La balance", detail: "voit seule la cible et donne un indice : un mot, un membre ou une œuvre." },
  { titre: "Ta tête", detail: "glisse-la sur le cadran, là où tu penses, puis pose." },
  { titre: "Les points", detail: "4, 3 ou 2 selon la distance. La balance gagne la moyenne des autres." },
];

/** L'aide de La balance : les règles en étapes, le nombre de joueurs. */
export function AideBalance() {
  return (
    <>
      <Etapes etapes={ETAPES_BALANCE} />
      <p>
        {MIN_JOUEURS} à {MAX_JOUEURS} joueurs, à distance. Chacun est la balance à son tour.
      </p>
    </>
  );
}

/** L'accueil de La balance : une manche se joue toute seule, puis « Créer un salon » ; le code reçu, replié en dessous. */
export function Entree() {
  const [erreur, setErreur] = useState<string | null>(null);
  const bouton = <CreerSalon className="bouton large" echec={setErreur} />;
  return (
    <AccueilJeu
      className="bl-accueil"
      titre="La balance"
      phrase="Une cible cachée. Un seul indice."
      demo={<DemoBalance />}
      aide={
        <>
          <AideBalance />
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
