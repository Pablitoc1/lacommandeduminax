"use client";

import { useState } from "react";
import type { CandidatDTO, TypeOeuvre } from "@/lib/types";
import { classeImage, imageCandidat, nomCandidat } from "@/components/libelles";

const ETIQUETTE: Record<TypeOeuvre, string> = {
  artiste: "Artiste",
  son: "Son",
  album: "Album",
  film: "Film",
  serie: "Série",
  anime: "Anime",
  jeu: "Jeu",
  livre: "Livre",
  personnage: "Personnage",
  video: "Vidéo",
  chaine: "Chaîne",
  lien: "Lien",
  libre: "",
};

function empreinte(texte: string): number {
  let h = 0;
  for (const c of texte) h = (h * 31 + c.charCodeAt(0)) | 0;
  return Math.abs(h);
}

/**
 * L'affiche d'un candidat, à sa forme (carrée pour un album, en hauteur pour un film), dans les limites de l'écran.
 * Sans image, une affiche dessinée : le titre en grand, sur une des trois couleurs des awards.
 */
export function Affiche({ c, className = "" }: { c: CandidatDTO; className?: string }) {
  const image = imageCandidat(c);
  // L'adresse d'une image qui n'a pas pu se charger : on montre alors l'affiche dessinée.
  const [cassee, setCassee] = useState<string | null>(null);
  if (image && cassee !== image.url) {
    const forme = Math.min(1.25, Math.max(0.66, image.largeur / Math.max(1, image.hauteur)));
    return (
      // eslint-disable-next-line @next/next/no-img-element -- images de notre serveur
      <img
        src={image.url}
        alt=""
        draggable={false}
        onError={() => setCassee(image.url)}
        className={`c-affiche ${className}${classeImage(c)}`}
        style={{ aspectRatio: forme }}
      />
    );
  }
  const titre = nomCandidat(c).trim() || "?";
  const etiquette = c.genre === "membre" ? "" : ETIQUETTE[c.oeuvre.type];
  const teinte = empreinte(titre) % 3;
  const taille = titre.length <= 8 ? "court" : titre.length <= 22 ? "moyen" : "long";
  return (
    <span aria-hidden="true" className={`c-affiche dessinee teinte-${teinte} ${className}`} style={{ aspectRatio: c.genre === "membre" ? 1 : 2 / 3 }}>
      {etiquette && <span className="c-etiquette">{etiquette}</span>}
      <span className={`titre-affiche ${taille}`}>{titre}</span>
    </span>
  );
}
