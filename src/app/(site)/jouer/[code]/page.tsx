import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { lireCode } from "@/lib/balance";
import { nomsFigurines } from "@/lib/bande";
import { Salon } from "@/components/balance/Salon";
import { SalonFile } from "@/components/file/SalonFile";
import { SalonNain } from "@/components/nain/SalonNain";
import { Chargement } from "@/components/ui/Chargement";
import { modeSimulation } from "@/server/mode";
import * as file from "@/server/salons/file/service";
import * as nain from "@/server/salons/nain/service";
import { identiteDuCompte, jetonAppareil } from "@/server/salons/joueur";
import { existe, joueurPresent } from "@/server/salons/service";

/** Un code mène au salon de n'importe quel jeu en direct : La balance, La file ou Le nain et les 5 questions. */
export async function generateMetadata({ params }: PageProps<"/jouer/[code]">): Promise<Metadata> {
  const code = lireCode((await params).code) ?? "";
  const jeu = code && file.existe(code) ? "La file" : code && nain.existe(code) ? "Le nain et les 5 questions" : "La balance";
  const apercu = { title: jeu === "Le nain et les 5 questions" ? "Le nain et les 5 questions : je te défie" : `Rejoins ma partie de ${jeu}`, description: code ? `Code ${code}, sans compte.` : "Sans compte." };
  return {
    title: jeu,
    description: apercu.description,
    openGraph: { type: "website", locale: "fr_FR", siteName: "La Commande du Minax", ...apercu },
    twitter: { card: "summary_large_image", ...apercu },
  };
}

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
  const [compte, jeton] = await Promise.all([modeSimulation() ? null : identiteDuCompte(), jetonAppareil()]);
  const identite = compte ? { nom: compte.nom, figurine: compte.figurine } : null;
  const noms = nomsFigurines();
  if (code && file.existe(code))
    return <SalonFile key={code} code={code} compte={identite} present={!!jeton && file.joueurPresent(code, jeton)} ferme={false} noms={noms} />;
  if (code && nain.existe(code))
    return <SalonNain key={code} code={code} compte={identite} present={!!jeton && nain.joueurPresent(code, jeton)} noms={noms} />;
  const ouvert = code !== "" && existe(code);
  return <Salon key={code} code={code} compte={identite} present={ouvert && !!jeton && joueurPresent(code, jeton)} ferme={!ouvert} noms={noms} />;
}
