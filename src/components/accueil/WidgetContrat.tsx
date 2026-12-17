"use client";

/* eslint-disable @next/next/no-img-element -- têtes de la bande, petites images fixes */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  dans,
  texteJours,
  type MonContratDTO,
  type WidgetContratDTO,
} from "@/lib/contrat";
import { portraitFigurine } from "@/lib/figurines";
import {
  demanderContrat,
  reconnaitreContrat,
  voterContrat,
} from "@/server/contrat/actions";
import { Mission } from "@/components/contrat/Carte";
import { MessageErreur } from "@/components/ui/Erreur";
import { Icone } from "@/components/ui/Icone";

/** Le temps qui reste sur mon contrat, et à quoi il sert. */
function delai(c: MonContratDTO): string | null {
  if (c.etat === "propose") return texteJours(c.jours);
  if (c.etat === "en_cours") return dans(c.echeance);
  if (c.etat === "preuve") return dans(c.reponseAvant);
  if (c.etat === "vote") return dans(c.voteFinLe);
  return null;
}
const TAMPON: Partial<Record<MonContratDTO["etat"], string>> = {
  propose: "Secret",
  en_cours: "Secret",
  preuve: "En attente",
  vote: "Au vote",
  rempli: "Rempli",
  rate: "Raté",
};

/**
 * Le widget du contrat sur l'accueil (membres seulement) : la chose la plus pressée d'abord.
 * Répondre à un contrat sur soi, ou voter, se fait d'un toucher ici (brief, critères de réussite).
 */
export function WidgetContrat({ d }: { d: WidgetContratDTO }) {
  const router = useRouter();
  const [erreur, setErreur] = useState<string | null>(null);
  const [enCours, demarrer] = useTransition();
  const agir = (
    action: () => Promise<{ ok: boolean; message?: string }>,
    ensuite?: () => void,
  ) =>
    demarrer(async () => {
      setErreur(null);
      const r = await action();
      if (r.ok) ensuite?.();
      else setErreur(r.message ?? null);
    });

  const urgence = d.aReconnaitre
    ? "repondre"
    : d.aTrancher
      ? "trancher"
      : d.eu
        ? "eu"
        : null;
  const c = d.contrat;
  const libre = !c || c.etat === "rempli" || c.etat === "rate";

  return (
    <section
      className="widget-ct"
      aria-labelledby="widget-ct-titre"
      data-urgence={urgence ?? undefined}
      data-libre={(!urgence && libre) || undefined}
    >
      <img
        className="widget-ct-parrain"
        src={portraitFigurine("parrain", 256)}
        alt=""
        width={256}
        height={256}
      />
      {!urgence && libre ? (
        <h2 id="widget-ct-titre" className="widget-ct-sur">
          Le contrat
        </h2>
      ) : (
        <p className="widget-ct-sur">Le contrat</p>
      )}
      {d.aReconnaitre ? (
        <>
          <h2 id="widget-ct-titre">Quelqu&apos;un dit t&apos;avoir eu</h2>
          <Link href="/contrat" prefetch={false} className="widget-ct-mission">
            <Mission texte={d.aReconnaitre.mission} />
          </Link>
          <div className="widget-ct-deux">
            <button
              type="button"
              className="bouton"
              disabled={enCours}
              onClick={() =>
                agir(() => reconnaitreContrat(d.aReconnaitre!.id, true))
              }
            >
              J&apos;avoue
            </button>
            <button
              type="button"
              className="bouton second"
              disabled={enCours}
              onClick={() =>
                agir(() => reconnaitreContrat(d.aReconnaitre!.id, false))
              }
            >
              Je nie
            </button>
          </div>
          <Link
            href="/contrat"
            prefetch={false}
            className="bouton texte widget-ct-preuve"
          >
            Voir la preuve
          </Link>
        </>
      ) : d.aTrancher ? (
        <>
          <h2 id="widget-ct-titre">
            {d.aTrancher.tueur?.nom ?? "Quelqu'un"} dit avoir eu{" "}
            {d.aTrancher.cible.nom}
          </h2>
          <Link href="/contrat" prefetch={false} className="widget-ct-mission">
            <Mission texte={d.aTrancher.mission} />
          </Link>
          <div className="widget-ct-deux">
            <button
              type="button"
              className="bouton"
              disabled={enCours}
              onClick={() => agir(() => voterContrat(d.aTrancher!.id, true))}
            >
              Validé
            </button>
            <button
              type="button"
              className="bouton second"
              disabled={enCours}
              onClick={() => agir(() => voterContrat(d.aTrancher!.id, false))}
            >
              Pas validé
            </button>
          </div>
          <Link
            href="/contrat"
            prefetch={false}
            className="bouton texte widget-ct-preuve"
          >
            Voir la preuve
          </Link>
        </>
      ) : d.eu ? (
        <>
          <div className="widget-ct-ligne">
            <img
              src={portraitFigurine(d.eu.tueur?.figurine ?? "parrain", 128)}
              alt=""
              width={56}
              height={56}
            />
            <h2 id="widget-ct-titre">
              {d.eu.tueur?.nom ?? "Quelqu'un"} t&apos;a eu
            </h2>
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
          {c && <span className="widget-ct-tampon">{TAMPON[c.etat]}</span>}
          <div className="widget-ct-actions">
            <Link href="/contrat/ecrire" prefetch={false} className="bouton">
              <span>
                Écrire<span className="widget-ct-long"> un contrat</span>
              </span>
            </Link>
            {d.nbMissions > 0 && (
              <button
                type="button"
                className="bouton second widget-ct-demander"
                aria-busy={enCours || undefined}
                onClick={() =>
                  agir(demanderContrat, () => router.push("/contrat"))
                }
              >
                <Icone nom="enveloppe" />
                <span className="widget-mot">
                  Demander<span className="widget-ct-long"> un contrat</span>
                </span>
              </button>
            )}
          </div>
        </>
      ) : (
        <>
          <div className="widget-ct-dossier">
            <img
              src={portraitFigurine(c.cible.figurine, 128)}
              alt=""
              width={64}
              height={64}
            />
            <h2 id="widget-ct-titre">{c.cible.nom}</h2>
            {delai(c) && (
              <span className="widget-ct-delai" suppressHydrationWarning>
                {delai(c)}
              </span>
            )}
          </div>
          <span className="widget-ct-tampon">{TAMPON[c.etat]}</span>
          <Link href="/contrat" prefetch={false} className="bouton">
            {c.etat === "propose" ? "Voir le contrat" : "Mon contrat"}
          </Link>
        </>
      )}
      <MessageErreur texte={erreur} />
    </section>
  );
}
