import type { ReactNode } from "react";
import type { CandidatDTO } from "@/lib/types";
import { Avatar } from "@/components/ui/Avatar";
import { detailCandidat, nomCandidat } from "@/components/libelles";
import { classeTitre, teinteDe } from "./couverture";

/** Le contenu d'une ligne (`.ligne`) pour un candidat : vignette, nom, détail. */
export function LigneCandidat({ candidat }: { candidat: CandidatDTO }) {
  const detail = detailCandidat(candidat);
  return (
    <>
      {candidat.genre === "membre" ? (
        <Avatar membre={candidat.membre} grande />
      ) : candidat.oeuvre.affiche ? (
        // eslint-disable-next-line @next/next/no-img-element -- images servies par notre serveur, déjà réduites
        <img src={candidat.oeuvre.affiche.urlVignette} alt="" className="vignette" />
      ) : (
        <i aria-hidden="true" className="vignette-vide couverture" style={teinteDe(nomCandidat(candidat))}>
          {(nomCandidat(candidat).trim()[0] ?? "?").toUpperCase()}
        </i>
      )}
      <span>
        <b className="truncate">{nomCandidat(candidat)}</b>
        {detail && <span className="doux block truncate">{detail}</span>}
      </span>
    </>
  );
}

/** La pochette d'un candidat (œuvre : son affiche ; membre : sa photo ; sinon l'initiale, ou le nom entier). */
export function Pochette({ candidat, nomEntier = false }: { candidat: CandidatDTO; nomEntier?: boolean }) {
  const src = candidat.genre === "membre" ? candidat.membre.photo?.url : candidat.oeuvre.affiche?.url;
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element -- images servies par notre serveur, déjà réduites
    return <img src={src} alt="" className="pochette" />;
  }
  if (candidat.genre === "oeuvre") {
    // Sans affiche : le titre en gros au milieu de la couverture.
    return (
      <span aria-hidden="true" className="pochette-vide couverture" style={teinteDe(nomCandidat(candidat))}>
        <span className={classeTitre(nomCandidat(candidat))}>{nomCandidat(candidat)}</span>
      </span>
    );
  }
  return (
    <span aria-hidden="true" className="pochette-vide">
      {nomEntier ? nomCandidat(candidat) : (nomCandidat(candidat).trim()[0] ?? "?").toUpperCase()}
    </span>
  );
}

/** Une œuvre du comptoir : pochette, titre, auteur. `coche` : le rond en haut à droite (choisir, rang). */
export function OeuvreCandidat({ candidat, coche }: { candidat: CandidatDTO; coche?: ReactNode }) {
  const detail = detailCandidat(candidat);
  return (
    <>
      {coche !== undefined && <span className="coche">{coche}</span>}
      <Pochette candidat={candidat} />
      <b>{nomCandidat(candidat)}</b>
      {detail && <span className="auteur truncate">{detail}</span>}
    </>
  );
}
