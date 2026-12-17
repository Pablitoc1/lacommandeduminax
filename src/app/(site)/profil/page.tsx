import type { Metadata } from "next";
import { Suspense } from "react";
import { Profil } from "@/components/comptes/Profil";
import { MesRecaps } from "@/components/recap/MesRecaps";
import { Chargement } from "@/components/ui/Chargement";
import { Erreur } from "@/components/ui/Erreur";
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
  const m = await moi();
  if (!m) return <Erreur erreur="NON_CONNECTE" message="Connecte-toi pour voir ton profil." />;
  return (
    <>
      <MesRecaps />
      <Profil moi={m} />
    </>
  );
}
