"use client";

import Link from "next/link";
import { useRef, useState, useTransition, type FormEvent, type ReactNode, type RefObject } from "react";
import { ETAPES_DATEES, PHASES, type CalendrierDTO, type EditionResumeDTO, type EtapeDatee, type Phase } from "@/lib/types";
import { changerPhase, reglerCalendrier } from "@/server/actions/edition";
import { dateLisible, depuisChampDate, versChampDate } from "@/components/dates";
import { NOM_PHASE } from "@/components/libelles";
import { Champ } from "@/components/ui/Champ";
import { MessageErreur } from "@/components/ui/Erreur";
import { Icone } from "@/components/ui/Icone";

const ACTION: Partial<Record<Phase, { bouton: string; effet: string }>> = {
  propositions: { bouton: "Ouvrir les propositions", effet: "Tout le monde peut proposer et répondre." },
  nominations: { bouton: "Annoncer les nommés", effet: "Les propositions sont figées. Les nommés sont calculés." },
  vote: { bouton: "Ouvrir le vote", effet: "Chacun vote parmi les nommés, en secret." },
  ceremonie: { bouton: "Lancer la cérémonie", effet: "Les votes sont clos et les résultats calculés. Toi seul les vois." },
  publiee: { bouton: "Publier les gagnants", effet: "Les gagnants deviennent visibles de tous." },
};

/** Ce que l'admin règle pour chaque étape datée : le moment où elle commence. */
const NOM_DATE: Record<EtapeDatee, string> = {
  propositions: "Ouverture des propositions",
  nominations: "Annonce des nommés",
  vote: "Ouverture du vote",
  ceremonie: "Cérémonie (fin du vote)",
};

/** Les étapes de l'édition, avec leur date prévue, et le réglage des dates (feuille du comptoir). */
export function Phases({ edition }: { edition: EditionResumeDTO }) {
  const feuille = useRef<HTMLDialogElement>(null);
  const rang = PHASES.indexOf(edition.phase);
  const { dates } = edition.calendrier;

  return (
    <section className="pile" aria-labelledby="titre-edition">
      <h2 id="titre-edition" className="section">
        {edition.nom} {edition.annee}
      </h2>
      <ol className="etapes" aria-label="Étapes de l'édition">
        {PHASES.map((p, i) => {
          const date = (ETAPES_DATEES as readonly string[]).includes(p) ? dates[p as EtapeDatee] : undefined;
          return (
            <li key={p} className={i < rang ? "faite" : ""} aria-current={p === edition.phase ? "step" : undefined}>
              <span className="numero">{i < rang ? <Icone nom="coche" className="ic h-4 w-4" /> : i + 1}</span>
              <span className="grid">
                {NOM_PHASE[p]}
                {date && <span className="petit doux">{dateLisible(date)}</span>}
              </span>
            </li>
          );
        })}
      </ol>
      <button type="button" className="bouton texte self-start" onClick={() => feuille.current?.showModal()}>
        <Icone nom="crayon" />
        {Object.keys(dates).length ? "Changer les dates" : "Fixer les dates"}
      </button>

      {edition.phase === "ceremonie" && (
        <Link href="/ceremonie" className="bouton second large">
          Ouvrir le diaporama
        </Link>
      )}

      <Feuille refFeuille={feuille} titre="Les dates">
        <ReglageDates edition={edition} fermer={() => feuille.current?.close()} />
      </Feuille>
    </section>
  );
}

function ReglageDates({ edition, fermer }: { edition: EditionResumeDTO; fermer: () => void }) {
  const [erreur, setErreur] = useState<string | null>(null);
  const [enCours, demarrer] = useTransition();
  const { dates, lienCeremonie } = edition.calendrier;

  function enregistrer(evenement: FormEvent<HTMLFormElement>) {
    evenement.preventDefault();
    const f = new FormData(evenement.currentTarget);
    const nouvelles: CalendrierDTO["dates"] = {};
    for (const etape of ETAPES_DATEES) {
      const iso = depuisChampDate(String(f.get(etape) ?? ""));
      if (iso) nouvelles[etape] = iso;
    }
    const lien = String(f.get("lienCeremonie") ?? "").trim();
    setErreur(null);
    demarrer(async () => {
      const r = await reglerCalendrier(edition.id, { dates: nouvelles, lienCeremonie: lien || null });
      if (r.ok) fermer();
      else setErreur(r.message);
    });
  }

  return (
    <form onSubmit={enregistrer} className="pile">
      <p className="petit doux">Affichées à tous. Les étapes changent seulement quand tu les lances.</p>
      {ETAPES_DATEES.map((etape) => (
        <Champ key={etape} id={`date-${etape}`} name={etape} type="datetime-local" etiquette={NOM_DATE[etape]} defaultValue={versChampDate(dates[etape])} />
      ))}
      <Champ
        id="lienCeremonie"
        name="lienCeremonie"
        type="url"
        inputMode="url"
        etiquette="Lien de la cérémonie"
        placeholder="https://discord.gg/…"
        defaultValue={lienCeremonie ?? ""}
        aide="Montré pendant le vote et la cérémonie."
      />
      <button type="submit" className="bouton large" disabled={enCours} aria-busy={enCours}>
        Enregistrer
      </button>
      <MessageErreur texte={erreur} />
    </form>
  );
}

/**
 * Le passage à l'étape suivante : en bas de l'admin, après la participation, avec une confirmation.
 * Pendant les nominations, on peut encore rouvrir les propositions (personne n'a voté).
 */
export function EtapeSuivante({ edition }: { edition: EditionResumeDTO }) {
  const feuille = useRef<HTMLDialogElement>(null);
  const feuilleRetour = useRef<HTMLDialogElement>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [enCours, demarrer] = useTransition();
  const rang = PHASES.indexOf(edition.phase);
  const suivante = PHASES[rang + 1] as Phase | undefined;
  const action = suivante ? ACTION[suivante] : undefined;
  const datePrevue = suivante && (ETAPES_DATEES as readonly string[]).includes(suivante) ? edition.calendrier.dates[suivante as EtapeDatee] : undefined;

  function aller(cible: Phase, ref: RefObject<HTMLDialogElement | null>) {
    setErreur(null);
    demarrer(async () => {
      const r = await changerPhase(edition.id, cible);
      ref.current?.close();
      if (!r.ok) setErreur(r.message);
    });
  }

  if (!suivante || !action) return null;
  return (
    <section className="pile-serree" aria-labelledby="titre-etape-suivante">
      <h2 id="titre-etape-suivante" className="section">
        Étape suivante
      </h2>
      {datePrevue && <p className="petit doux">Prévue le {dateLisible(datePrevue)}.</p>}
      <button type="button" className="bouton large" onClick={() => feuille.current?.showModal()} disabled={enCours}>
        {action.bouton}
      </button>
      {edition.phase === "nominations" && (
        <button type="button" className="bouton texte self-center" onClick={() => feuilleRetour.current?.showModal()} disabled={enCours}>
          Rouvrir les propositions
        </button>
      )}
      <MessageErreur texte={erreur} />

      <Feuille refFeuille={feuille} titre={action.bouton}>
        <div className="pile">
          <p>{action.effet}</p>
          <p className="doux">{suivante === "nominations" ? "Tu pourras rouvrir les propositions tant que le vote n'est pas ouvert." : "On ne peut pas revenir en arrière."}</p>
          <button type="button" className="bouton large" onClick={() => aller(suivante, feuille)} disabled={enCours} aria-busy={enCours}>
            Confirmer
          </button>
          <button type="button" className="bouton texte large" onClick={() => feuille.current?.close()}>
            Annuler
          </button>
        </div>
      </Feuille>

      {edition.phase === "nominations" && (
        <Feuille refFeuille={feuilleRetour} titre="Rouvrir les propositions">
          <div className="pile">
            <p>Les nommés sont retirés. Chacun peut à nouveau proposer.</p>
            <p className="doux">Ils seront recalculés à la prochaine annonce.</p>
            <button type="button" className="bouton large" onClick={() => aller("propositions", feuilleRetour)} disabled={enCours} aria-busy={enCours}>
              Confirmer
            </button>
            <button type="button" className="bouton texte large" onClick={() => feuilleRetour.current?.close()}>
              Annuler
            </button>
          </div>
        </Feuille>
      )}
    </section>
  );
}

function Feuille({ refFeuille, titre, children }: { refFeuille: RefObject<HTMLDialogElement | null>; titre: string; children: ReactNode }) {
  return (
    <dialog ref={refFeuille} className="feuille" aria-label={titre}>
      <header>
        <h2 className="section">{titre}</h2>
        <button type="button" className="rond" aria-label="Fermer" onClick={() => refFeuille.current?.close()}>
          <Icone nom="croix" />
        </button>
      </header>
      {children}
    </dialog>
  );
}
