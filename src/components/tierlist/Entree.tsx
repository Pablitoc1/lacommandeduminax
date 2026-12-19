"use client";

import type { ReactNode } from "react";
import { AccueilJeu } from "@/components/jeux/accueil";
import { Etapes } from "@/components/jeux/aide";
import { DemoTierlist } from "./DemoTierlist";

const ETAPES = [
  { titre: "Une carte", detail: "à la fois : un membre, un son, un anime, un plat." },
  { titre: "Touche sa ligne,", detail: "de S à D. Touche une carte posée pour la déplacer." },
  { titre: "Partage", detail: "l'image, et compare avec les autres." },
];

/**
 * L'accueil de la Tierlist (docs/design/accueil-jeux/) : une tierlist se joue toute seule, puis « Classer ».
 * Les actions viennent de la page (elles dépendent des tierlists en base) ; la liste complète est dans /tierlist/toutes.
 */
export function EntreeTierlist({ actions }: { actions: ReactNode }) {
  return (
    <AccueilJeu
      className="tl-accueil"
      titre="Tierlist"
      phrase="Classe tout, de S à D."
      demo={<DemoTierlist />}
      aide={
        <>
          <Etapes etapes={ETAPES} />
          <p>Sans compte, ton classement reste sur cet appareil. Avec un compte, tu vois qui pense comme toi.</p>
        </>
      }
      action={actions}
    />
  );
}
