"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { HAUT_TETE, imageAnimateur } from "@/components/jungles/Animateur";
import { FIGURINES } from "@/lib/figurines";

/**
 * La petite figurine de la Tierlist, en entier (même principe que l'écran de question des Jungles) : un hôte de la bande
 * se tient à côté de la carte, plus petit qu'elle (« de la déco, un petit bonus », le PO, 17/12).
 * Il commente dans sa bulle la carte qu'on vient de poser.
 */

/** Le dernier classement fait : la figurine le commente. */
export type Pose = { n: number; ligne: string; rang: number; nbLignes: number };

const HAUT = ["Respect.", "Mérité.", "Logique."];
const MILIEU = ["Ça se défend.", "Validé.", "Bien vu."];
const BAS = ["Sévère.", "Aïe.", "Il va s'en souvenir."];

/** L'hôte d'une tierlist sans membre à l'écran : toujours le même pour une même tierlist. */
export function hoteDe(cle: string): string {
  let h = 0;
  for (let i = 0; i < cle.length; i++) h = (h * 31 + cle.charCodeAt(i)) | 0;
  return FIGURINES[Math.abs(h) % FIGURINES.length];
}

function commentaire(p: Pose): string {
  const liste = p.rang === 0 ? HAUT : p.rang === p.nbLignes - 1 ? BAS : MILIEU;
  // Court, pour ne pas couvrir la carte : « S ? Respect. »
  return `${p.ligne} ? ${liste[p.n % liste.length]}`;
}

type Props = { membre: string; derniere: Pose | null };

export function Presentateur({ membre, derniere }: Props) {
  // La bulle répond à la dernière carte posée, puis s'efface au bout de 2,4 s.
  const [effacee, setEffacee] = useState(0);
  const n = derniere?.n ?? 0;
  useEffect(() => {
    if (!n) return;
    const fin = setTimeout(() => setEffacee(n), 2400);
    return () => clearTimeout(fin);
  }, [n]);
  const bulle = derniere && effacee !== n ? commentaire(derniere) : null;

  return (
    <span className="animateur tl-presentateur" style={{ "--tete": HAUT_TETE[membre] ?? 0.2 } as CSSProperties} aria-hidden="true">
      {bulle && (
        <span key={n} className="animateur-bulle reagit">
          {bulle}
        </span>
      )}
      {/* eslint-disable-next-line @next/next/no-img-element -- image déjà réduite, servie par notre serveur */}
      <img key={membre} src={imageAnimateur(membre, "s")} alt="" width={330} height={440} decoding="async" />
    </span>
  );
}
