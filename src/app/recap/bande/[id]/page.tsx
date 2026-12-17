import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { recitBande } from "@/components/recap/bande";
import { Story } from "@/components/recap/Story";
import { Erreur } from "@/components/ui/Erreur";
import { prenomsBande } from "@/server/bande";
import { palmares } from "@/server/lecture/palmares";

export const metadata: Metadata = { title: "Le récap de la bande" };
export const viewport: Viewport = { themeColor: "#f1d68c", viewportFit: "cover" };

/** Le récap de la bande d'une édition publiée (archive comprise), en story comme « Mon année ». */
export default function PageRecapBande({ params }: PageProps<"/recap/bande/[id]">) {
  return (
    <Suspense fallback={<div className="recap" />}>
      <Contenu params={params} />
    </Suspense>
  );
}

async function Contenu({ params }: Pick<PageProps<"/recap/bande/[id]">, "params">) {
  const { id } = await params;
  const retour = `/historique/${encodeURIComponent(id)}`;
  const p = await palmares(id);
  if (!p.ok || p.donnees.edition.phase !== "publiee") {
    return (
      <main className="page awards pile flex-1 content-center py-10">
        <Erreur erreur={p.ok ? "MAUVAISE_PHASE" : p.erreur} message={p.ok ? "Les gagnants ne sont pas encore publiés." : p.message} />
        <Link href="/historique" className="bouton second justify-self-start">
          Retour
        </Link>
      </main>
    );
  }
  return <Story recit={recitBande(p.donnees)} retour={retour} prenoms={prenomsBande()} />;
}
