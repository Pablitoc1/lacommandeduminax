"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { EditionDTO, PaquetDTO } from "@/lib/types";
import { EventailCartes } from "@/components/cartes/EventailCartes";
import { NomJungles } from "@/components/cartes/NomJungles";
import { Icone } from "@/components/ui/Icone";

/**
 * L'écran de fin, après « Terminer » (maquette des récaps en cartes validée le 18/12) : trois de mes cartes en éventail,
 * déjà retournées, et « Voir mes cartes » qui mène au paquet. Les cartes arrivent juste après (mes réponses viennent de changer).
 */
export function FinNominations({ edition, aFaire = 0, onAFaire }: { edition: EditionDTO; aFaire?: number; onAFaire?: () => void }) {
  const [paquet, setPaquet] = useState<PaquetDTO | null>(null);

  useEffect(() => {
    const arret = new AbortController();
    fetch(`/api/editions/${encodeURIComponent(edition.id)}/cartes`, { signal: arret.signal, cache: "no-store" })
      .then((r) => (r.ok ? (r.json() as Promise<PaquetDTO>) : null))
      .then((p) => p && setPaquet(p))
      .catch(() => {});
    return () => arret.abort();
  }, [edition.id]);

  const ouvertes = paquet?.cartes.filter((c) => !c.fermee).length ?? 0;
  return (
    <section className="fin-cartes" aria-labelledby="fin-titre">
      <NomJungles nom={edition.nom} annee={edition.annee} numero={edition.numero} forme="grand" />
      <h1 id="fin-titre">{edition.phase === "vote" ? "Ton vote est enregistré." : "Tes nominations sont envoyées."}</h1>
      <div className="fin-cartes-eventail">{paquet && <EventailCartes paquet={paquet} />}</div>
      <p>{ouvertes ? `Ton récap est prêt : ${ouvertes} cartes à partager.` : "Modifiable jusqu'à la fin de l'étape."}</p>
      <Link href={`/recap/${encodeURIComponent(edition.id)}?depuis=jungles`} className="bouton">
        Voir mes cartes
      </Link>
      {aFaire > 0 && onAFaire && (
        <button type="button" className="bouton second" onClick={onAFaire}>
          {aFaire} question{aFaire > 1 ? "s" : ""} sans réponse
          <Icone nom="droite" />
        </button>
      )}
      <Link href="/" className="bouton texte">
        Retour à l&apos;accueil
      </Link>
    </section>
  );
}
