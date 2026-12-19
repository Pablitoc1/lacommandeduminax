"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { AccueilJeu } from "@/components/jeux/accueil";
import { Etapes, FeuilleAide } from "@/components/jeux/aide";
import { demanderContrat } from "@/server/contrat/actions";
import { MessageErreur } from "@/components/ui/Erreur";
import { Icone } from "@/components/ui/Icone";
import { DemoContrat } from "./DemoContrat";
import { useAgir } from "./agir";

const ETAPES = [
  { titre: "Demande", detail: "un contrat : une cible, une mission, un délai." },
  { titre: "Fais-le", detail: "sans qu'elle se doute de rien." },
  { titre: "Sur le site,", detail: "c'est vu tout seul. Dans la vraie vie, envoie une preuve." },
  { titre: "La cible", detail: "avoue, ou nie et les autres votent." },
];

/** « Comment jouer » du contrat : à l'accueil et sur le bureau. */
export function AideContrat({ nbMissions }: { nbMissions?: number }) {
  return (
    <>
      <Etapes etapes={ETAPES} />
      <p>
        Écris des contrats pour la pile : personne ne sait qui les a écrits.
        {nbMissions !== undefined && ` Dans la pile : ${nbMissions === 0 ? "aucun" : nbMissions}.`}
      </p>
    </>
  );
}

/** Le registre (sur toi, le tableau, les derniers contrats) : replié dans une feuille, à l'accueil. */
function BoutonRegistre({ children }: { children: ReactNode }) {
  const [ouvert, setOuvert] = useState(false);
  return (
    <>
      <button type="button" className="bouton texte petit" aria-haspopup="dialog" onClick={() => setOuvert(true)}>
        Le registre
      </button>
      <FeuilleAide ouverte={ouvert} surFermer={() => setOuvert(false)} titre="Le registre" className="ct-feuille-registre">
        {children}
      </FeuilleAide>
    </>
  );
}

/**
 * L'accueil du contrat, quand on n'en a pas (docs/design/accueil-jeux/) : le parrain montre un contrat rempli en jouant,
 * « Écrire un contrat » en rouge (le PO, 17/12), « Demander un contrat » à côté, le registre replié.
 */
export function EntreeContrat({ nbMissions, habit, registre }: { nbMissions: number; habit?: "" | "-noel"; registre: ReactNode | null }) {
  const { agir, erreur, occupe } = useAgir();
  return (
    <AccueilJeu
      className="ct-accueil"
      titre="Le contrat"
      phrase="Une cible. Une mission. Pas un mot."
      demo={<DemoContrat habit={habit} />}
      aide={<AideContrat nbMissions={nbMissions} />}
      action={
        <Link href="/contrat/ecrire" className="bouton large">
          <Icone nom="crayon" /> Écrire un contrat
        </Link>
      }
      second={
        <>
          {nbMissions > 0 && (
            <button type="button" className="bouton large second" onClick={() => agir("demander", demanderContrat)} aria-busy={occupe("demander")}>
              Demander un contrat
            </button>
          )}
          <MessageErreur texte={erreur} />
          {registre && <BoutonRegistre>{registre}</BoutonRegistre>}
        </>
      }
    />
  );
}
