import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Profil } from "@/components/comptes/Profil";
import { MesRecaps } from "@/components/recap/MesRecaps";
import { Chargement } from "@/components/ui/Chargement";
import { Erreur } from "@/components/ui/Erreur";
import { Icone } from "@/components/ui/Icone";
import { nomsBande } from "@/server/lecture/bande";
import { moi } from "@/server/lecture/comptes";

export const metadata: Metadata = { title: "Mon profil" };

export default function PageProfil() {
  return (
    <>
      <h1 className="titre">Mon profil</h1>
      <Suspense fallback={<Chargement />}>
        <Contenu />
      </Suspense>
    </>
  );
}

async function Contenu() {
  const [m, noms] = await Promise.all([moi(), nomsBande()]);
  if (!m) return <Erreur erreur="NON_CONNECTE" message="Connecte-toi pour voir ton profil." />;
  return (
    <>
      <MesRecaps />
      <Profil moi={m} noms={noms} />
      {/* L'administration n'est plus dans le menu (trois onglets pour tous, le PO, 18/12) : elle est ici, pour qui y a droit. */}
      {(m.adminSite || m.role !== "membre") && (
        <Link href="/admin" className="bouton second profil-admin">
          <Icone nom="reglages" />
          Admin
        </Link>
      )}
    </>
  );
}
