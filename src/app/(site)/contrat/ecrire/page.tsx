import type { Metadata } from "next";
import { Suspense } from "react";
import { nomsFigurines } from "@/lib/bande";
import { Ecrire } from "@/components/contrat/Ecrire";
import { Chargement } from "@/components/ui/Chargement";
import { Erreur } from "@/components/ui/Erreur";
import { enResultat } from "@/server/acces";
import { prenomsBande } from "@/server/bande";
import { joueur } from "@/server/contrat/lecture";
import { connection } from "next/server";

export const metadata: Metadata = { title: "Écrire un contrat" };

export default function PageEcrire() {
  return (
    <Suspense fallback={<Chargement lignes={3} />}>
      <Contenu />
    </Suspense>
  );
}

async function Contenu() {
  await connection();
  const r = await enResultat(joueur);
  if (!r.ok) return <Erreur erreur={r.erreur} message={r.message} />;
  return <Ecrire noms={nomsFigurines(prenomsBande())} />;
}
