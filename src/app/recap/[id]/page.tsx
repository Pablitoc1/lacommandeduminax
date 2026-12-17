import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { recitPerso } from "@/components/recap/chapitres";
import { Story } from "@/components/recap/Story";
import { Erreur } from "@/components/ui/Erreur";
import { prenomsBande } from "@/server/bande";
import { recap } from "@/server/lecture/recap";

export const metadata: Metadata = { title: "Mon année" };
export const viewport: Viewport = { themeColor: "#f1d68c", viewportFit: "cover" };

/** Mon récap « Mon année », plein écran comme une story (sans le haut du site). */
export default function PageRecap({ params, searchParams }: PageProps<"/recap/[id]">) {
  return (
    <Suspense fallback={<div className="recap" />}>
      <Contenu params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function Contenu({ params, searchParams }: Pick<PageProps<"/recap/[id]">, "params" | "searchParams">) {
  const { id } = await params;
  const depuis = (await searchParams).depuis;
  const retour = depuis === "jungles" ? "/jungles?q=recap" : "/profil";
  const r = await recap(id);
  if (!r.ok) {
    return (
      <main className="page awards pile flex-1 content-center py-10">
        <Erreur erreur={r.erreur} message={r.message} />
        <Link href={retour} className="bouton second justify-self-start">
          Retour
        </Link>
      </main>
    );
  }
  return <Story recit={recitPerso(r.donnees)} retour={retour} prenoms={prenomsBande()} />;
}
