"use client";

import { forwardRef, useEffect, useState, type CSSProperties } from "react";
import { HAUT_TETE, imageAnimateur } from "@/components/jungles/Animateur";
import { FIGURINES } from "@/lib/figurines";

/**
 * La figurine de la Tierlist, en entier, face à nous (même principe que l'écran de question des Jungles) :
 * le membre qu'on classe arrive en pied au lieu de sa tête ronde ; pour les autres cartes, un hôte de la bande
 * se tient à côté. Elle commente dans sa bulle la carte qu'on vient de poser.
 */

/** Le dernier classement fait : la figurine le commente. */
export type Pose = { n: number; titre: string; ligne: string; rang: number; nbLignes: number };

const HAUT = ["Respect.", "Mérité.", "Logique."];
const MILIEU = ["Ça se défend.", "Validé.", "Bien vu."];
const BAS = ["Sévère.", "Aïe.", "Il va s'en souvenir."];

/** Les membres de la bande qui ont leur figurine en pied. */
export const aSaFigurine = (id: string | null | undefined): id is string => !!id && FIGURINES.includes(id);

/** L'hôte d'une tierlist sans membre à l'écran : toujours le même pour une même tierlist. */
export function hoteDe(cle: string): string {
  let h = 0;
  for (let i = 0; i < cle.length; i++) h = (h * 31 + cle.charCodeAt(i)) | 0;
  return FIGURINES[Math.abs(h) % FIGURINES.length];
}

function commentaire(p: Pose): string {
  const liste = p.rang === 0 ? HAUT : p.rang === p.nbLignes - 1 ? BAS : MILIEU;
  return `${p.titre} en ${p.ligne}. ${liste[p.n % liste.length]}`;
}

type Props = { membre: string; derniere: Pose | null; variante: "carte" | "hote" };

export const Presentateur = forwardRef<HTMLSpanElement, Props>(function Presentateur({ membre, derniere, variante }, ref) {
  const [bulle, setBulle] = useState<string | null>(null);
  const n = derniere?.n ?? 0;

  useEffect(() => {
    if (!derniere) return;
    setBulle(commentaire(derniere));
    const fin = setTimeout(() => setBulle(null), 2400);
    return () => clearTimeout(fin);
    // Une bulle par carte posée.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n]);

  return (
    <span ref={ref} className={`animateur tl-presentateur ${variante}`} style={{ "--tete": HAUT_TETE[membre] ?? 0.2 } as CSSProperties} data-tete={HAUT_TETE[membre] ?? 0.2} aria-hidden="true">
      {bulle && (
        <span key={n} className="animateur-bulle reagit">
          {bulle}
        </span>
      )}
      {/* eslint-disable-next-line @next/next/no-img-element -- image déjà réduite, servie par notre serveur */}
      <img key={membre} src={imageAnimateur(membre, "l")} srcSet={`${imageAnimateur(membre, "s")} 330w, ${imageAnimateur(membre, "l")} 720w`} sizes="(min-width: 60rem) 18rem, 8rem" alt="" width={720} height={960} decoding="async" />
    </span>
  );
});
