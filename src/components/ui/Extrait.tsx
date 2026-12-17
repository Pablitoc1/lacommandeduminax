"use client";

import { useEffect } from "react";
import type { CandidatDTO } from "@/lib/types";
import { Icone } from "./Icone";
import { arreter, jouer, useLecture, type Morceau } from "./lecteur";

/** Le morceau à jouer pour un candidat, s'il a un extrait (musique de Deezer, ou simulation). */
export function morceauDe(c: CandidatDTO): Morceau | null {
  if (c.genre !== "oeuvre") return null;
  // Toute la musique : une suggestion de l'équipe est retrouvée sur Deezer par le serveur au moment d'écouter.
  const musique = c.oeuvre.type === "son" || c.oeuvre.type === "album" || c.oeuvre.type === "artiste";
  if (!c.oeuvre.aUnExtrait && !(musique && c.cle.startsWith("manuel:"))) return null;
  return { cle: c.cle, titre: c.oeuvre.titre, sousTitre: c.oeuvre.sousTitre, image: c.oeuvre.affiche?.urlVignette ?? null };
}

/**
 * Le bouton lecture posé sur une affiche (à côté du bouton qui choisit, jamais dedans) : écouter avant de choisir.
 * Réutilisable partout (questions, vote, cérémonie).
 */
export function BoutonExtrait({ morceau, className = "" }: { morceau: Morceau; className?: string }) {
  const { morceau: enCours, etat } = useLecture();
  const ici = enCours?.cle === morceau.cle;
  const joue = ici && etat === "lecture";
  const charge = ici && etat === "chargement";
  return (
    <button
      type="button"
      className={`bouton-extrait${joue ? " joue" : ""}${charge ? " charge" : ""}${ici && etat === "erreur" ? " erreur" : ""} ${className}`}
      aria-label={ici ? `Arrêter l'extrait de ${morceau.titre}` : `Écouter un extrait de ${morceau.titre}`}
      aria-pressed={ici}
      onClick={() => jouer(morceau)}
    >
      {joue ? (
        <span className="egaliseur" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      ) : (
        <Icone nom="lecture" />
      )}
    </button>
  );
}

/**
 * La barre « en cours de lecture », en bas de l'écran : pochette, titre, avancement, et un bouton pour couper.
 * Le son s'arrête quand l'écran qui l'affiche disparaît.
 */
export function BarreLecture() {
  const { morceau, etat, progres, joue } = useLecture();
  useEffect(() => () => arreter(), []);
  if (!morceau) return null;
  return (
    <div className="barre-lecture" role="status" aria-live="polite">
      {morceau.image ? (
        // eslint-disable-next-line @next/next/no-img-element -- images servies par notre serveur, déjà réduites
        <img src={morceau.image} alt="" className="barre-lecture-image" />
      ) : (
        <span className="barre-lecture-image" aria-hidden="true" />
      )}
      <span className="barre-lecture-texte">
        <b>{etat === "erreur" ? "Pas d'extrait pour celui-là" : (joue ?? morceau.titre)}</b>
        <span>
          {etat === "erreur" ? morceau.titre : joue ? morceau.titre : (morceau.sousTitre ?? "Extrait")}
          {morceau.cle.startsWith("deezer:") && etat !== "erreur" && " · Extrait Deezer"}
        </span>
      </span>
      <button type="button" className="rond" onClick={arreter} aria-label="Couper le son">
        <Icone nom={etat === "erreur" ? "croix" : "pause"} />
      </button>
      <span className="barre-lecture-progres" aria-hidden="true" style={{ transform: `scaleX(${progres})` }} />
    </div>
  );
}
