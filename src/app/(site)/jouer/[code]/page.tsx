import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { lireCode } from "@/lib/balance";
import { nomsFigurines } from "@/lib/bande";
import { Salon } from "@/components/balance/Salon";
import { Chargement } from "@/components/ui/Chargement";
import { prenomsBande } from "@/server/bande";
import { modeSimulation } from "@/server/mode";
import { identiteDuCompte, jetonAppareil } from "@/server/salons/joueur";
import { existe, joueurPresent } from "@/server/salons/service";

export const metadata: Metadata = { title: "La balance" };

export default function PageSalon({ params }: PageProps<"/jouer/[code]">) {
  return (
    <Suspense fallback={<Chargement lignes={3} />}>
      <Contenu params={params} />
    </Suspense>
  );
}

async function Contenu({ params }: { params: PageProps<"/jouer/[code]">["params"] }) {
  await connection();
  const code = lireCode((await params).code) ?? "";
  const ouvert = code !== "" && existe(code);
  const [compte, jeton] = await Promise.all([modeSimulation() ? null : identiteDuCompte(), jetonAppareil()]);
  return (
    <Salon
      key={code}
      code={code}
      compte={compte ? { nom: compte.nom, figurine: compte.figurine } : null}
      present={ouvert && !!jeton && joueurPresent(code, jeton)}
      ferme={!ouvert}
      noms={nomsFigurines(prenomsBande())}
    />
  );
}
