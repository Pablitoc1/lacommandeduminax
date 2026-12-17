"use client";

import { useRef, useState, useTransition } from "react";
import type { CandidatDTO, Id, Phase, PropositionsCategorieDTO } from "@/lib/types";
import { retirerProposition } from "@/server/actions/edition";
import { nomCandidat } from "@/components/libelles";
import { LigneCandidat } from "@/components/jungles/Candidat";
import { MessageErreur } from "@/components/ui/Erreur";
import { Icone } from "@/components/ui/Icone";

type Choisie = { questionId: Id; titre: string; candidat: CandidatDTO };

/** Administrateur, avant le vote : ce qui a été proposé par catégorie, pour retirer un hors-sujet. */
export function Moderation({ categories, phase }: { categories: PropositionsCategorieDTO[]; phase: Phase }) {
  const feuille = useRef<HTMLDialogElement>(null);
  const [choisie, setChoisie] = useState<Choisie | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [enCours, demarrer] = useTransition();
  const avecPropositions = categories.filter((c) => c.proposees.length > 0);
  if (!avecPropositions.length) return null;

  function ouvrir(c: Choisie) {
    setChoisie(c);
    setErreur(null);
    feuille.current?.showModal();
  }

  function retirer() {
    if (!choisie) return;
    setErreur(null);
    demarrer(async () => {
      const r = await retirerProposition(choisie.questionId, choisie.candidat.cle);
      if (r.ok) feuille.current?.close();
      else setErreur(r.message);
    });
  }

  return (
    <section className="pile-serree" aria-labelledby="titre-moderation">
      <div>
        <h2 id="titre-moderation" className="section">
          Propositions
        </h2>
        <p className="petit doux">Retire ce qui est hors sujet avant le vote.</p>
      </div>
      <ul className="lignes">
        {avecPropositions.map((cat) => (
          <li key={cat.question.id}>
            <details className="moderation">
              <summary className="ligne">
                <span>
                  <b className="truncate">{cat.question.titre}</b>
                  <span className="petit doux block truncate">
                    {cat.question.theme} · {cat.proposees.length} proposée{cat.proposees.length > 1 ? "s" : ""}
                  </span>
                </span>
                <Icone nom="droite" />
              </summary>
              <ul className="lignes">
                {cat.proposees.map((p) => (
                  <li key={p.candidat.cle} className="ligne">
                    <LigneCandidat candidat={p.candidat} />
                    <span className="nb petit doux whitespace-nowrap">
                      {p.nb} fois{phase === "nominations" && p.nomme ? " · nommé" : ""}
                    </span>
                    <button
                      type="button"
                      className="rond"
                      aria-label={`Retirer ${nomCandidat(p.candidat)}`}
                      onClick={() => ouvrir({ questionId: cat.question.id, titre: cat.question.titre, candidat: p.candidat })}
                    >
                      <Icone nom="croix" />
                    </button>
                  </li>
                ))}
              </ul>
            </details>
          </li>
        ))}
      </ul>

      <dialog ref={feuille} className="feuille" aria-labelledby="titre-retirer">
        <header>
          <h2 className="section" id="titre-retirer">
            Retirer {choisie ? `« ${nomCandidat(choisie.candidat)} »` : ""}
          </h2>
          <button type="button" className="rond" aria-label="Fermer" onClick={() => feuille.current?.close()}>
            <Icone nom="croix" />
          </button>
        </header>
        <div className="pile">
          <p>
            {choisie?.titre} : la proposition disparaît pour tout le monde.
            {phase === "nominations" ? " Les nommés sont recalculés." : ""}
          </p>
          <button type="button" className="bouton large" onClick={retirer} disabled={enCours} aria-busy={enCours}>
            Retirer
          </button>
          <button type="button" className="bouton texte large" onClick={() => feuille.current?.close()}>
            Annuler
          </button>
          <MessageErreur texte={erreur} />
        </div>
      </dialog>
    </section>
  );
}
