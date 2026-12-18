"use client";

/* eslint-disable @next/next/no-img-element -- la figurine du nain, image fixe du jeu */
import { useEffect, useRef, useState } from "react";

export type Humeur = "parle" | "tourne" | "boude" | "saute";

const TOUR = "/jeux/nain/tour.webp";
const VUES = 24;

/**
 * Le nain, animateur du jeu : la figurine entière (sa vraie image 3D), une bulle à côté. Il respire au repos,
 * sautille quand il parle, fait un tour sur lui-même (les 24 vues du tour de la figurine) quand ça se passe bien,
 * secoue la tête quand ça se passe mal. Rien ne bouge en « mouvements réduits ».
 * `cle` change à chaque nouvelle réplique : c'est elle qui relance le mouvement.
 */
export function Nain({ texte, humeur = "parle", cle }: { texte: string; humeur?: Humeur; cle: string }) {
  const [mouvement, setMouvement] = useState<Humeur | null>(null);
  const [vue, setVue] = useState(-1);
  const bulle = useRef<HTMLParagraphElement>(null);

  // La planche du tour se charge une fois la page prête : elle ne retarde pas l'affichage.
  useEffect(() => {
    const t = setTimeout(() => {
      const i = new Image();
      i.src = TOUR;
    }, 1200);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- le mouvement suit chaque nouvelle réplique
    setMouvement(humeur === "tourne" ? "saute" : humeur);
    bulle.current?.animate([{ transform: "scale(.86)", opacity: 0.3 }, { transform: "none", opacity: 1 }], { duration: 320, easing: "cubic-bezier(.2,.8,.3,1)" });
    if (humeur !== "tourne") return;
    let k = 0;
    setVue(0);
    const i = setInterval(() => {
      k += 1;
      if (k >= VUES) {
        clearInterval(i);
        setVue(-1);
      } else setVue(k);
    }, 32);
    return () => clearInterval(i);
  }, [cle, humeur]);

  return (
    <div className="nn-scene">
      <div className="nn-nain" data-mouvement={mouvement ?? undefined} onAnimationEnd={(e) => e.animationName !== "nn-respire" && setMouvement(null)} aria-hidden="true">
        <img src="/jeux/nain/nain.webp" alt="" width={320} height={318} style={{ visibility: vue >= 0 ? "hidden" : undefined }} />
        {vue >= 0 && <span className="nn-tour" style={{ backgroundImage: `url(${TOUR})`, backgroundPosition: `${(vue % 6) * 20}% ${Math.floor(vue / 6) * (100 / 3)}%` }} />}
      </div>
      <p ref={bulle} className="nn-bulle" aria-live="polite">
        {texte}
      </p>
    </div>
  );
}
