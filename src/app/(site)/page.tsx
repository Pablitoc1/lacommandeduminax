import { Suspense } from "react";
import { Affiche } from "@/components/accueil/Affiche";
import { CarteInviter } from "@/components/partage/CarteInviter";
import { RangeeJeux } from "@/components/jeux/CarteJeu";
import { cartesJeux } from "@/components/jeux/cartes";
import { Chargement } from "@/components/ui/Chargement";
import { widgetContrat } from "@/server/contrat/lecture";
import { moi } from "@/server/lecture/comptes";
import { editionEnCours, vitrine } from "@/server/lecture/edition";
import { listeTierlists } from "@/server/tierlist/lecture";

export default function Accueil() {
  return (
    <Suspense fallback={<Chargement lignes={2} />}>
      <Contenu />
    </Suspense>
  );
}

/**
 * L'accueil (le PO, 18/12, docs/design/navigation/README.md) : l'événement à l'affiche, avec une seule action,
 * puis le carrousel des jeux. Un nouveau jeu est une carte de plus (src/components/jeux/cartes.ts), rien d'autre ne change ici.
 * Les éditions passées sont dans la page The Jungles.
 */
async function Contenu() {
  const [m, edition, tl] = await Promise.all([moi(), vitrine(), listeTierlists()]);
  const tierlists = tl.ok ? tl.donnees.tierlists : null;
  if (!m) {
    return (
      <div className="accueil">
        <h1 className="cache">La Commande du Minax</h1>
        <Affiche edition={edition} perso={null} connecte={false} figurine />
        <RangeeJeux cartes={cartesJeux({ connecte: false, contrat: null, tierlists })} avant={<CarteInviter />} />
      </div>
    );
  }
  const [r, contrat] = await Promise.all([editionEnCours(), widgetContrat()]);
  return (
    <div className="accueil">
      <h1 className="cache">La Commande du Minax</h1>
      <Affiche edition={edition} perso={r.ok ? r.donnees : null} connecte admin={m.adminSite} figurine />
      <RangeeJeux cartes={cartesJeux({ connecte: true, contrat, tierlists })} avant={<CarteInviter />} />
    </div>
  );
}
