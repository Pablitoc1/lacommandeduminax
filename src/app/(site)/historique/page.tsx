import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Chargement } from "@/components/ui/Chargement";
import { Erreur } from "@/components/ui/Erreur";
import { Icone } from "@/components/ui/Icone";
import { historique } from "@/server/lecture/edition";

export const metadata: Metadata = { title: "Historique" };

export default function PageHistorique() {
  return (
    <>
      <h1 className="titre">Les éditions</h1>
      <Suspense fallback={<Chargement />}>
        <Liste />
      </Suspense>
    </>
  );
}

function dateDuJour(iso: string): string {
  return new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" });
}

async function Liste() {
  const r = await historique();
  if (!r.ok) return <Erreur erreur={r.erreur} message={r.message} />;
  if (r.donnees.length === 0) return <p className="vide doux">Aucune édition terminée pour l&apos;instant.</p>;
  // Chaque édition est une affiche jaune, posée de travers sur le comptoir : on la touche pour ouvrir son palmarès.
  // Pas de préchargement : il ajoutait environ 3 Ko par édition à la page (et le palmarès a son propre écran de chargement).
  return (
    <ul className="affiches-passees">
      {r.donnees.map((e) => (
        <li key={e.id}>
          <Link href={`/historique/${e.id}`} prefetch={false} className="affiche-passee">
            <span className="affiche-sur">
              {e.numero === 1 ? "1re" : `${e.numero}e`} édition
              {e.calendrier.dates.ceremonie ? ` · ${dateDuJour(e.calendrier.dates.ceremonie)}` : e.origine === "archive" ? " · archive" : ""}
            </span>
            <b className="affiche-titre">
              {e.nom} <span>{e.annee}</span>
            </b>
            <span className="affiche-passee-voir">
              <Icone nom="trophee" />
              Palmarès
              <Icone nom="droite" />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
