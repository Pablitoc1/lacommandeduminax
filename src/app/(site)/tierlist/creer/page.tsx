import type { Metadata } from "next";
import { Suspense } from "react";
import { Creer } from "@/components/tierlist/Creer";
import { NomsBande } from "@/components/tierlist/noms";
import { nomsBande } from "@/server/lecture/bande";

export const metadata: Metadata = { title: "Nouvelle tierlist" };

export default function PageCreer() {
  return (
    <Suspense>
      <AvecNoms />
    </Suspense>
  );
}

/** Les prénoms de la bande sont lus à chaque requête (réglage du serveur, jamais dans le dépôt). */
async function AvecNoms() {
  return (
    <NomsBande noms={await nomsBande()}>
      <Creer />
    </NomsBande>
  );
}
