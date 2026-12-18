"use client";

import type { CandidatDTO, EditionDTO, Id, QuestionDTO, Valeur } from "@/lib/types";
import { classeImage, imageCandidat, NOM_POINTS, nomCandidat, resumeValeur } from "@/components/libelles";
import { Icone, IconeTheme } from "@/components/ui/Icone";
import { formeDe } from "./champs/ChoixCandidats";
import { FinNominations } from "./FinNominations";
import { teinteDe } from "./couverture";

type Element = { question: QuestionDTO; theme: string; numeroTheme: number };

/** Mes réponses, par thème : on touche une ligne pour la changer, jusqu'à la fin de l'étape. */
export function Recap({
  edition,
  elements,
  propositions,
  votes,
  reponses,
  onOuvrir,
  onRetour,
  fin = false,
  aFaire = 0,
  onAFaire,
}: {
  edition: EditionDTO;
  elements: Element[];
  propositions: Record<Id, CandidatDTO[]>;
  votes: Record<Id, CandidatDTO[]>;
  reponses: Record<Id, Valeur>;
  onOuvrir: (index: number) => void;
  onRetour: () => void;
  /** Arrivé par « Terminer » : l'écran de fin. */
  fin?: boolean;
  aFaire?: number;
  onAFaire?: () => void;
}) {
  const vote = edition.phase === "vote";

  function resume(q: QuestionDTO): string | null {
    if (q.type === "categorie") {
      const liste = (vote ? votes : propositions)[q.id];
      if (!liste?.length) return null;
      return vote && liste.length > 1
        ? liste.map((c, i) => `${NOM_POINTS[i]} ${nomCandidat(c)}`).join(", ")
        : liste.map(nomCandidat).join(", ");
    }
    const v = reponses[q.id];
    return v ? resumeValeur(v, edition.participants) : null;
  }

  function candidatsDe(q: QuestionDTO): CandidatDTO[] {
    if (q.type === "categorie") return (vote ? votes : propositions)[q.id] ?? [];
    const v = reponses[q.id];
    return v?.type === "oeuvre" ? v.candidats : [];
  }

  const themes = [...new Set(elements.map((e) => e.numeroTheme))];

  return (
    <>
      {fin ? (
        <div className="pile">
          <FinNominations edition={edition} aFaire={aFaire} onAFaire={onAFaire} />
          <h2 className="section mt-4">Mes réponses</h2>
        </div>
      ) : (
        <div className="pile-serree">
          <button type="button" className="rond -ml-2" onClick={onRetour} aria-label="Retour aux questions">
            <Icone nom="gauche" />
          </button>
          <h1 className="titre">Mes réponses</h1>
          <p className="doux">Modifiables jusqu&apos;à la fin de l&apos;étape.</p>
        </div>
      )}

      {themes.map((n) => (
        <section key={n} className="pile-serree">
          <h2 className="flex items-center gap-2 fort">
            <IconeTheme nom={edition.themes[n]?.nom ?? ""} />
            {edition.themes[n]?.nom}
          </h2>
          <ul className="lignes">
            {elements.map((e, i) => {
              if (e.numeroTheme !== n) return null;
              const r = resume(e.question);
              return (
                <li key={e.question.id}>
                  <button type="button" className="ligne" onClick={() => onOuvrir(i)}>
                    <Vignettes candidats={candidatsDe(e.question)} carre={formeDe(e.question) !== "portrait"} />
                    <span>
                      <b>{e.question.titre}</b>
                      <span className={`block truncate ${r ? "" : "doux"}`}>{r ?? "Pas de réponse"}</span>
                    </span>
                    <Icone nom="crayon" />
                    <span className="cache">Modifier</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </>
  );
}

/** Les affiches choisies, en tout petit, au début de la ligne. */
function Vignettes({ candidats, carre }: { candidats: CandidatDTO[]; carre: boolean }) {
  if (!candidats.length) return null;
  return (
    <span className="recap-vignettes" aria-hidden="true">
      {candidats.slice(0, 3).map((c) => {
        const image = imageCandidat(c);
        return image ? (
          // eslint-disable-next-line @next/next/no-img-element -- images servies par notre serveur, déjà réduites
          <img key={c.cle} src={image.urlVignette} alt="" loading="lazy" className={`${carre ? "carre" : ""}${classeImage(c)}`.trim() || undefined} />
        ) : (
          <i key={c.cle} className={`couverture${carre ? " carre" : ""}`} style={teinteDe(nomCandidat(c))} />
        );
      })}
    </span>
  );
}
