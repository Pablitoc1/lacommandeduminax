"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import type { CandidatDTO, Id, QuestionDTO } from "@/lib/types";
import { NOM_POINTS, detailCandidat, nomCandidat } from "@/components/libelles";
import { Icone } from "@/components/ui/Icone";
import { Infobulle } from "@/components/ui/Infobulle";
import { BoutonExtrait, morceauDe } from "@/components/ui/Extrait";
import { Assiette, Visuel, formeDe } from "./ChoixCandidats";
import { volerVersAssiette } from "../vol";

/**
 * Vote d'une catégorie parmi les nommés : on touche les affiches dans l'ordre (1er, 2e, 3e),
 * elles se posent sur l'assiette. Toucher une affiche classée (dans le mur ou sur l'assiette) la retire.
 * Au moment de passer à la suite, la cloche tombe sur le podium.
 */
export function Podium({
  question,
  nommes,
  vote,
  moiId,
  ferme,
  assietteDans,
  onChange,
}: {
  question: QuestionDTO;
  nommes: CandidatDTO[];
  vote: CandidatDTO[];
  moiId: Id;
  ferme: boolean;
  /** Où poser l'assiette (voir ChoixCandidats). Absent : ici même. */
  assietteDans?: HTMLElement | null;
  onChange: (cles: string[]) => void;
}) {
  const places = Math.max(1, question.maxVote);
  const cles = vote.map((c) => c.cle);
  const forme = formeDe(question);
  const [nouveau, setNouveau] = useState<string | null>(null);
  const [secoue, setSecoue] = useState(0);

  function toucher(cle: string) {
    if (cles.includes(cle)) return onChange(cles.filter((c) => c !== cle));
    if (places > 1 && cles.length >= places) return setSecoue((n) => n + 1);
    setNouveau(cle);
    onChange(places === 1 ? [cle] : [...cles, cle]);
  }

  if (nommes.length === 0) return <p className="vide doux">Pas de nommés dans cette catégorie.</p>;

  const aidePoints =
    places === 1
      ? "Un seul choix."
      : `Touche dans l'ordre. ${Array.from({ length: places }, (_, i) => `${NOM_POINTS[i]} : ${places - i} pt${places - i > 1 ? "s" : ""}`).join(", ")}.`;

  const assiette = (
    <Assiette
      key={secoue}
      choisis={vote}
      max={places}
      forme={forme}
      ferme={ferme}
      nouveau={nouveau}
      secoue={secoue > 0}
      rangs
      onRetirer={(cle) => onChange(cles.filter((c) => c !== cle))}
    />
  );
  return (
    <div className="pile">
      {assietteDans === undefined ? assiette : assietteDans && createPortal(assiette, assietteDans)}
      <p className="cache" aria-live="polite">
        {cles.length} sur {places}
      </p>
      <section className="pile-serree">
        <h2 className="petit doux fort flex items-center gap-1">
          {places === 1 ? "Choisis ton gagnant" : `Les nommés · ton podium ${cles.length} / ${places}`}
          <Infobulle texte={aidePoints} libelle="Comment ça compte" />
        </h2>
        <ul className="mur">
          {nommes.map((c) => {
            const rang = cles.indexOf(c.cle);
            const soiMeme = c.genre === "membre" && c.membre.compteId === moiId;
            const bloque = soiMeme || (rang < 0 && places > 1 && cles.length >= places);
            const detail = detailCandidat(c);
            const morceau = morceauDe(c);
            return (
              <li key={c.cle} className="avec-extrait">
                <button
                  type="button"
                  className={`tuile${soiMeme ? " soi-meme" : ""}`}
                  aria-pressed={rang >= 0}
                  aria-disabled={bloque || undefined}
                  aria-label={`${nomCandidat(c)}${detail ? `, ${detail}` : ""}${rang >= 0 ? `, ${NOM_POINTS[rang]}` : ""}${soiMeme ? ", c'est toi" : ""}`}
                  onClick={(e) => {
                    if (soiMeme) return;
                    if (rang < 0 && !bloque) volerVersAssiette(e.currentTarget.querySelector(".tuile-image"));
                    toucher(c.cle);
                  }}
                >
                  <span className={`tuile-image forme-${forme}`}>
                    <Visuel candidat={c} />
                    {!soiMeme && (
                      <span className="tuile-coche" aria-hidden="true">
                        {rang >= 0 ? places > 1 ? <b>{rang + 1}</b> : <Icone nom="coche" /> : <Icone nom="plus" />}
                      </span>
                    )}
                  </span>
                  <b>{nomCandidat(c)}</b>
                  {soiMeme ? <span className="tuile-detail">C&apos;est toi</span> : detail && <span className="tuile-detail">{detail}</span>}
                </button>
                {morceau && <BoutonExtrait morceau={morceau} />}
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
