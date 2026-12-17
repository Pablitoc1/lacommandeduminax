import Link from "next/link";
import type { ReactNode } from "react";
import type { EditionResumeDTO } from "@/lib/types";
import { NOM_PHASE } from "@/components/libelles";
import { Icone } from "@/components/ui/Icone";

type Rubrique = { titre: string; detail: string; lien: string; teinte: "jaune" | "comptoir"; image: ReactNode; prechargement?: false };

/**
 * Ce qu'il y a sur le site, en tickets posés sur le comptoir. Aujourd'hui les awards, la Tierlist et les archives des awards ;
 * un nouvel événement ou une nouvelle rubrique s'ajoute ici, un ticket de plus.
 */
export function Rubriques({ edition }: { edition: EditionResumeDTO | null }) {
  const rubriques: Rubrique[] = [
    ...(edition && edition.phase !== "preparation"
      ? [
          {
            titre: `${edition.nom} ${edition.annee}`,
            detail: NOM_PHASE[edition.phase],
            lien: "/jungles",
            teinte: "jaune" as const,
            // eslint-disable-next-line @next/next/no-img-element -- la cloche de l'affiche, déjà chargée
            image: <img src="/awards/cloche-480.webp" alt="" width={480} height={360} />,
          },
        ]
      : []),
    {
      titre: "Tierlist",
      detail: "Classe ce que tu veux",
      lien: "/tierlist",
      teinte: "comptoir",
      prechargement: false, // comme dans le menu : chargée au toucher, pour le poids de l'accueil
      image: <Icone nom="liste" />,
    },
    {
      titre: "Les éditions passées",
      detail: "Palmarès et diaporamas",
      lien: "/historique",
      teinte: "comptoir",
      image: <Icone nom="trophee" />,
    },
  ];

  return (
    <section className="pile-serree" aria-labelledby="rubriques">
      <h2 id="rubriques" className="section">
        Au comptoir
      </h2>
      <ul className="tickets">
        {rubriques.map((r) => (
          <li key={r.lien}>
            <Link href={r.lien} prefetch={r.prechargement} className="ticket" data-teinte={r.teinte}>
              <span className="ticket-image" aria-hidden="true">
                {r.image}
              </span>
              <b>{r.titre}</b>
              <span className="doux">{r.detail}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
