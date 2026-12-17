"use client";

/* eslint-disable @next/next/no-img-element -- têtes de la bande, petites images fixes */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { dans, type MonContratDTO, type WidgetContratDTO } from "@/lib/contrat";
import { portraitFigurine } from "@/lib/figurines";
import { demanderContrat, reconnaitreContrat, voterContrat } from "@/server/contrat/actions";
import { Mission } from "@/components/contrat/Carte";
import { MessageErreur } from "@/components/ui/Erreur";

/** Une ligne sur mon contrat, lue par moi seul. */
function resume(c: MonContratDTO): { sur: string; titre: string; detail: string; tete: string } {
  const cible = { tete: portraitFigurine(c.cible.figurine, 128), titre: c.cible.nom };
  switch (c.etat) {
    case "propose":
      return { sur: "Le parrain", titre: "Un travail pour toi", detail: "Personne ne doit savoir.", tete: portraitFigurine("parrain", 128) };
    case "en_cours":
      return { ...cible, sur: "Ta cible", detail: `Il reste ${dans(c.echeance)}` };
    case "preuve":
      return { ...cible, sur: "Ta cible", detail: "Doit avouer ou nier" };
    case "vote":
      return { ...cible, sur: "Ta cible nie", detail: "La bande tranche" };
    case "rempli":
      return { ...cible, sur: "Contrat rempli", detail: "Du beau travail." };
    default:
      return { ...cible, sur: "Contrat raté", detail: "Ça arrive." };
  }
}

/**
 * Le widget du contrat sur l'accueil (membres seulement) : la chose la plus pressée d'abord.
 * Répondre à un contrat sur soi, ou voter, se fait d'un toucher ici (brief, critères de réussite).
 */
export function WidgetContrat({ d }: { d: WidgetContratDTO }) {
  const router = useRouter();
  const [erreur, setErreur] = useState<string | null>(null);
  const [enCours, demarrer] = useTransition();
  const agir = (action: () => Promise<{ ok: boolean; message?: string }>, ensuite?: () => void) =>
    demarrer(async () => {
      setErreur(null);
      const r = await action();
      if (r.ok) ensuite?.();
      else setErreur(r.message ?? null);
    });

  const urgence = d.aReconnaitre ? "repondre" : d.aTrancher ? "trancher" : d.eu ? "eu" : null;
  const c = d.contrat;
  const libre = !c || c.etat === "rempli" || c.etat === "rate";

  return (
    <section className="widget-ct" aria-labelledby="widget-ct-titre" data-urgence={urgence ?? undefined}>
      <p className="widget-ct-sur">Le contrat</p>
      {d.aReconnaitre ? (
        <>
          <h2 id="widget-ct-titre">Quelqu&apos;un dit t&apos;avoir eu</h2>
          <Link href="/contrat" prefetch={false} className="widget-ct-mission">
            <Mission texte={d.aReconnaitre.mission} />
          </Link>
          <div className="widget-ct-deux">
            <button type="button" className="bouton" disabled={enCours} onClick={() => agir(() => reconnaitreContrat(d.aReconnaitre!.id, true))}>
              J&apos;avoue
            </button>
            <button type="button" className="bouton second" disabled={enCours} onClick={() => agir(() => reconnaitreContrat(d.aReconnaitre!.id, false))}>
              Je nie
            </button>
          </div>
          <Link href="/contrat" prefetch={false} className="bouton texte widget-ct-preuve">
            Voir la preuve
          </Link>
        </>
      ) : d.aTrancher ? (
        <>
          <h2 id="widget-ct-titre">
            {d.aTrancher.tueur?.nom ?? "Quelqu'un"} dit avoir eu {d.aTrancher.cible.nom}
          </h2>
          <Link href="/contrat" prefetch={false} className="widget-ct-mission">
            <Mission texte={d.aTrancher.mission} />
          </Link>
          <div className="widget-ct-deux">
            <button type="button" className="bouton" disabled={enCours} onClick={() => agir(() => voterContrat(d.aTrancher!.id, true))}>
              Validé
            </button>
            <button type="button" className="bouton second" disabled={enCours} onClick={() => agir(() => voterContrat(d.aTrancher!.id, false))}>
              Pas validé
            </button>
          </div>
          <Link href="/contrat" prefetch={false} className="bouton texte widget-ct-preuve">
            Voir la preuve
          </Link>
        </>
      ) : d.eu ? (
        <>
          <div className="widget-ct-ligne">
            <img src={portraitFigurine(d.eu.tueur?.figurine ?? "parrain", 128)} alt="" width={56} height={56} />
            <h2 id="widget-ct-titre">{d.eu.tueur?.nom ?? "Quelqu'un"} t&apos;a eu</h2>
            <span className="widget-ct-tampon">Rempli</span>
          </div>
          <p className="widget-ct-mission">
            <Mission texte={d.eu.mission} />
          </p>
          <Link href="/contrat" prefetch={false} className="bouton">
            Le contrat
          </Link>
        </>
      ) : libre ? (
        <>
          <div className="widget-ct-ligne">
            <img src={portraitFigurine("parrain", 128)} alt="" width={56} height={56} />
            <h2 id="widget-ct-titre">{c ? (c.etat === "rempli" ? "Contrat rempli" : "Contrat raté") : "Une cible, une mission, 7 jours"}</h2>
          </div>
          <p className="widget-ct-detail">Personne ne doit savoir.</p>
          <button type="button" className="bouton" aria-busy={enCours || undefined} onClick={() => agir(demanderContrat, () => router.push("/contrat"))}>
            <span>Demander<span className="widget-ct-long"> un contrat</span></span>
          </button>
        </>
      ) : (
        (() => {
          const r = resume(c);
          return (
            <>
              <div className="widget-ct-ligne">
                <img src={r.tete} alt="" width={56} height={56} />
                <span>
                  <span className="widget-ct-detail">{r.sur}</span>
                  <h2 id="widget-ct-titre">{r.titre}</h2>
                </span>
                <span className="widget-ct-tampon">Secret</span>
              </div>
              <p className="widget-ct-detail" suppressHydrationWarning>
                {r.detail}
              </p>
              <Link href="/contrat" prefetch={false} className="bouton">
                {c.etat === "propose" ? "Voir le contrat" : "Mon contrat"}
              </Link>
            </>
          );
        })()
      )}
      <MessageErreur texte={erreur} />
    </section>
  );
}
