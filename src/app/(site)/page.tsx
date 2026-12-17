import { Suspense } from "react";
import { Affiche } from "@/components/accueil/Affiche";
import { Rubriques } from "@/components/accueil/Rubriques";
import { Chargement } from "@/components/ui/Chargement";
import { moi } from "@/server/lecture/comptes";
import { editionEnCours, vitrine } from "@/server/lecture/edition";

export default function Accueil() {
  return (
    <Suspense fallback={<Chargement lignes={2} />}>
      <Contenu />
    </Suspense>
  );
}

/** L'accueil : l'affiche des awards et l'action du moment, puis ce qu'il y a sur le site. */
async function Contenu() {
  const [m, edition] = await Promise.all([moi(), vitrine()]);
  if (!m) {
    return (
      <div className="accueil">
        <h1 className="cache">La Commande du Minax</h1>
        <Affiche edition={edition} perso={null} connecte={false} figurine />
      </div>
    );
  }
  const r = await editionEnCours();
  const perso = r.ok ? r.donnees : null;
  return (
    <div className="accueil">
      <h1 className="cache">La Commande du Minax</h1>
      <Affiche edition={edition} perso={perso} connecte admin={m.adminSite} figurine />
      <Rubriques edition={edition} />
    </div>
  );
}
