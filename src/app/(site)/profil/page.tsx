import "@/styles/profil.css";
import type { Metadata } from "next";
import { Suspense } from "react";
import { Profil } from "@/components/comptes/Profil";
import { MesRecaps } from "@/components/recap/MesRecaps";
import { MesTierlists } from "@/components/tierlist/MesTierlists";
import { Chargement } from "@/components/ui/Chargement";
import { Erreur } from "@/components/ui/Erreur";
import { monTampon } from "@/server/contrat/lecture";
import { nomsBande } from "@/server/lecture/bande";
import { maFigurinePerso, moi } from "@/server/lecture/comptes";

export const metadata: Metadata = { title: "Mon profil" };

/** Le profil (maquette validée par le PO le 18/12, docs/design/profil/) : la figurine en vitrine, mes récaps, mes tierlists, mon compte. */
export default function PageProfil() {
  return (
    <Suspense fallback={<Chargement />}>
      <Contenu />
    </Suspense>
  );
}

async function Contenu() {
  const [m, noms] = await Promise.all([moi(), nomsBande()]);
  if (!m) return <Erreur erreur="NON_CONNECTE" message="Connecte-toi pour voir ton profil." />;
  const [tampon, perso] = await Promise.all([monTampon(m.compteId), maFigurinePerso(m.compteId)]);
  // L'administration n'est pas dans le menu (trois onglets pour tous, le PO, 18/12) : elle est ici, pour qui y a droit.
  const admin = m.adminSite || m.role !== "membre";
  return (
    <Profil moi={m} perso={perso} noms={noms} tampon={tampon} admin={admin}>
      <Suspense fallback={null}>
        <MesRecaps figurine={m.figurine} />
      </Suspense>
      <Suspense fallback={null}>
        <MesTierlists />
      </Suspense>
    </Profil>
  );
}
