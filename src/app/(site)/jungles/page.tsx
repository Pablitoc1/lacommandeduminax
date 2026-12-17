import type { Metadata, Viewport } from "next";
import { redirect } from "next/navigation";
import { Suspense, type ComponentProps } from "react";
import { Affiche, editionPassee } from "@/components/accueil/Affiche";
import { Nommes } from "@/components/jungles/Nommes";
import { Questionnaire } from "@/components/jungles/Questionnaire";
import { Chargement } from "@/components/ui/Chargement";
import { Erreur } from "@/components/ui/Erreur";
import { moi } from "@/server/lecture/comptes";
import { editionEnCours, historique, vitrine } from "@/server/lecture/edition";

export const metadata: Metadata = { title: "The Jungles" };
export const viewport: Viewport = { themeColor: "#f1d68c" };

export default function PageJungles({ searchParams }: PageProps<"/jungles">) {
  return (
    <div className="awards">
      <Suspense fallback={<Chargement lignes={4} />}>
        <Contenu searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Contenu({ searchParams }: { searchParams: PageProps<"/jungles">["searchParams"] }) {
  const m = await moi();
  // Sans compte, ou quand il n'y a rien à remplir : l'affiche des awards, avec l'étape, la date et l'action du moment.
  if (!m) return <AfficheSeule edition={await vitrine()} perso={null} connecte={false} />;
  const r = await editionEnCours();
  if (!r.ok) return <Erreur erreur={r.erreur} message={r.message} />;
  const edition = r.donnees;

  if (edition && (edition.phase === "propositions" || edition.phase === "vote")) {
    const q = (await searchParams).q;
    return (
      <Questionnaire key={`${edition.id}-${edition.phase}`} edition={edition} moiId={m.compteId} depart={typeof q === "string" ? q : null} />
    );
  }
  if (edition?.phase === "nominations") return <Nommes edition={edition} />;
  // Le palmarès est tombé : on y va directement, sans page intermédiaire.
  if (edition?.phase === "publiee") redirect(`/historique/${edition.id}`);

  const [vue, h] = await Promise.all([vitrine(), historique()]);
  return <AfficheSeule edition={vue} perso={edition} connecte admin={m.adminSite} passee={h.ok ? editionPassee(h.donnees, vue) : null} />;
}

function AfficheSeule(props: ComponentProps<typeof Affiche>) {
  return (
    <div className="accueil">
      <h1 className="cache">The Jungles</h1>
      <Affiche {...props} />
    </div>
  );
}
