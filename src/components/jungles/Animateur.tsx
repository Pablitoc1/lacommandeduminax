"use client";

import { useEffect, useRef, useState } from "react";
import phrases from "@/components/accueil/phrases.json";
import { FIGURINES, imageBande } from "@/lib/figurines";

/**
 * L'animateur du thème (choix du PO, 17/12, piste A) : une seule figurine de la bande par thème, en grand.
 * Ordinateur : debout dans la colonne de gauche, sa bulle à hauteur du titre. Téléphone : dans la ligne du titre.
 * Il dit une phrase, et réagit quand on ajoute un choix (il saute et commente).
 */

/** La figurine qui anime un thème : une par thème, dans l'ordre de la bande. */
export function animateurDuTheme(rang: number): string {
  return FIGURINES[((rang % FIGURINES.length) + FIGURINES.length) % FIGURINES.length];
}

/** Son image en pied : grande (ordinateur, carte d'entrée) ou petite (téléphone). */
export function imageAnimateur(id: string, taille: "l" | "s"): string {
  return imageBande(`/bande/animateur/${id}-${taille}.webp`);
}

const RELANCES = ["Alors ?", "À toi.", "On t'écoute.", "Sois honnête.", "Pas de pression.", "Réfléchis bien."];
const REACTIONS = ["Logique.", "Validé.", "Respect.", "Bien vu.", "Ça se défend.", "Osé."];

/** Un nombre stable tiré d'un texte : la même question donne la même phrase au serveur et au navigateur. */
function hachage(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function relance(membre: string, cle: string): string {
  const siennes = phrases.filter((p) => p.membre === membre).map((p) => p.phrase);
  const toutes = [...siennes, ...RELANCES];
  return toutes[hachage(cle) % toutes.length];
}

type Props = {
  /** Le rang du thème dans la piste (0 pour le premier). */
  rang: number;
  /** La question affichée : la phrase change avec elle. */
  cle: string;
  /** Le nombre de choix posés sur l'assiette : il réagit quand ça monte ou descend. */
  choix: number;
  /** Le titre du dernier choix ajouté, s'il y en a un. */
  dernier?: string | null;
  /** « scene » : colonne de gauche sur ordinateur. « titre » : ligne du titre sur téléphone. */
  variante: "scene" | "titre";
};

export function Animateur({ rang, cle, choix, dernier, variante }: Props) {
  const membre = animateurDuTheme(rang);
  const [reaction, setReaction] = useState<string | null>(null);
  const [saut, setSaut] = useState(0);
  const image = useRef<HTMLImageElement>(null);
  const avant = useRef(choix);
  const cleAvant = useRef(cle);

  useEffect(() => {
    // Nouvelle question : on repart de zéro, sans réagir au changement de compte.
    if (cleAvant.current !== cle) {
      cleAvant.current = cle;
      avant.current = choix;
      setReaction(null);
      return;
    }
    const ecart = choix - avant.current;
    avant.current = choix;
    if (ecart === 0) return;
    const mot = REACTIONS[hachage(`${cle}-${choix}`) % REACTIONS.length];
    setReaction(ecart > 0 ? (dernier ? `${dernier}. ${mot}` : mot) : "Tu changes d'avis ?");
    setSaut((s) => s + 1);
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      image.current?.animate(
        [{ transform: "none" }, { transform: "translateY(-7%) rotate(-3deg)" }, { transform: "none" }, { transform: "translateY(-3%)" }, { transform: "none" }],
        { duration: 650, easing: "ease-out" },
      );
    const t = window.setTimeout(() => setReaction(null), 2600);
    return () => window.clearTimeout(t);
  }, [choix, cle, dernier]);

  const bulle = reaction ?? relance(membre, cle);
  const grande = variante === "scene";
  return (
    <div className={`animateur ${variante}`} aria-hidden="true">
      <div className="animateur-scene">
        <p key={`${bulle}-${saut}`} className={`animateur-bulle${reaction ? " reagit" : ""}`}>
          {bulle}
        </p>
        {/* eslint-disable-next-line @next/next/no-img-element -- image fixe servie par notre serveur, une seule par thème */}
        <img
          ref={image}
          src={imageAnimateur(membre, grande ? "l" : "s")}
          alt=""
          width={grande ? 720 : 330}
          height={grande ? 960 : 440}
          loading="lazy"
          decoding="async"
        />
      </div>
    </div>
  );
}
