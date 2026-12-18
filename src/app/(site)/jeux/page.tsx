import type { Metadata } from "next";
import { Suspense } from "react";
import { CarteJeu } from "@/components/jeux/CarteJeu";
import { cartesJeux } from "@/components/jeux/cartes";
import { RejoindrePartie } from "@/components/jeux/RejoindrePartie";
import { Chargement } from "@/components/ui/Chargement";
import { widgetContrat } from "@/server/contrat/lecture";
import { moi } from "@/server/lecture/comptes";
import { listeTierlists } from "@/server/tierlist/lecture";

export const metadata: Metadata = { title: "Jeux" };

/** Tous les jeux, une carte chacun (le PO, 18/12), et un seul champ pour rejoindre une partie en direct. Sans compte aussi. */
export default function PageJeux() {
  return (
    <div className="jeux">
      <div className="jeux-tete">
        <h1 className="titre">Jeux</h1>
        <RejoindrePartie />
      </div>
      <Suspense fallback={<Chargement lignes={2} />}>
        <Grille />
      </Suspense>
    </div>
  );
}

async function Grille() {
  const [m, tl] = await Promise.all([moi(), listeTierlists()]);
  const contrat = m ? await widgetContrat() : null;
  const cartes = cartesJeux({ connecte: Boolean(m), contrat, tierlists: tl.ok ? tl.donnees.tierlists : null });
  return (
    <ul className="grille-jeux">
      {cartes.map((c) => (
        <li key={c.id}>
          <CarteJeu carte={c} taille="grande" />
        </li>
      ))}
    </ul>
  );
}
