import { Suspense } from "react";
import { Affiche, editionPassee } from "@/components/accueil/Affiche";
import { WidgetBalance } from "@/components/accueil/WidgetBalance";
import { WidgetContrat } from "@/components/accueil/WidgetContrat";
import { WidgetTierlist } from "@/components/accueil/WidgetTierlist";
import { Chargement } from "@/components/ui/Chargement";
import { widgetContrat } from "@/server/contrat/lecture";
import { moi } from "@/server/lecture/comptes";
import { editionEnCours, historique, vitrine } from "@/server/lecture/edition";
import { listeTierlists } from "@/server/tierlist/lecture";

export default function Accueil() {
  return (
    <Suspense fallback={<Chargement lignes={2} />}>
      <Contenu />
    </Suspense>
  );
}

/**
 * L'accueil : les widgets des jeux et événements en cours, côte à côte sur ordinateur, l'un sous l'autre au téléphone.
 * Aujourd'hui les Jungles (l'affiche, l'action du moment, l'édition d'avant en petit), le contrat (membres), La balance et la Tierlist.
 * Un nouveau jeu ou événement s'ajoute ici, un widget de plus.
 */
async function Contenu() {
  const [m, edition, tl] = await Promise.all([moi(), vitrine(), listeTierlists()]);
  const tierlists = tl.ok ? tl.donnees.tierlists : null;
  if (!m) {
    return (
      <div className="accueil widgets">
        <h1 className="cache">La Commande du Minax</h1>
        <Affiche edition={edition} perso={null} connecte={false} figurine />
        <WidgetBalance />
        <WidgetTierlist tierlists={tierlists} />
      </div>
    );
  }
  const [r, h] = await Promise.all([editionEnCours(), historique()]);
  const perso = r.ok ? r.donnees : null;
  return (
    <div className="accueil widgets">
      <h1 className="cache">La Commande du Minax</h1>
      <Affiche edition={edition} perso={perso} connecte admin={m.adminSite} figurine passee={h.ok ? editionPassee(h.donnees, edition) : null} />
      <WidgetBalance />
      <Suspense fallback={null}>
        <Contrat />
      </Suspense>
      <WidgetTierlist tierlists={tierlists} />
    </div>
  );
}

/** Le contrat : à part, pour ne pas retarder l'affiche. */
async function Contrat() {
  const d = await widgetContrat();
  return d ? <WidgetContrat d={d} /> : null;
}
