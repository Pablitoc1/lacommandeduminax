"use client";

import { useEffect, useRef, useState } from "react";
import { Icone } from "@/components/ui/Icone";

/** Le temps passé sur chaque affiche avant la suivante. */
const PAUSE_AFFICHE = 3200;
/** Après un geste (doigt, souris, molette, clavier), le carrousel attend avant de repartir seul. */
const REPRISE = 4000;

/**
 * Le carrousel des affiches de l'accueil (le PO, 19/12) : il avance seul d'une affiche toutes les 3,2 s, revient au début à la fin,
 * et s'arrête dès qu'on le touche, le survole, le fait glisser ou y entre au clavier. Il ne bouge pas seul avec « mouvements réduits »,
 * hors de l'écran ou quand l'onglet est caché. On peut toujours le faire glisser du doigt (défilement natif, aimanté).
 */
export function Carrousel({ nombre, titre, fin, children }: { nombre: number; titre: React.ReactNode; fin: React.ReactNode; children: React.ReactNode }) {
  const liste = useRef<HTMLUListElement>(null);
  const [actif, setActif] = useState(0);

  useEffect(() => {
    const ul = liste.current;
    if (!ul) return;
    const reduit = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = true;
    let geste = false;
    let dernierAuto = 0;
    let reprise: ReturnType<typeof setTimeout> | undefined;

    const debut = () => parseFloat(getComputedStyle(ul).scrollPaddingInlineStart) || 0;
    const items = () => Array.from(ul.children) as HTMLElement[];
    const courant = () => {
      const x = ul.scrollLeft + debut();
      let meilleur = 0;
      items().forEach((li, i) => {
        if (Math.abs(li.offsetLeft - x) < Math.abs(items()[meilleur].offsetLeft - x)) meilleur = i;
      });
      return meilleur;
    };
    const arreter = (pourToujours = false) => {
      geste = true;
      clearTimeout(reprise);
      if (!pourToujours) reprise = setTimeout(() => (geste = false), REPRISE);
    };
    const avancer = () => {
      if (geste || !visible || document.hidden || reduit.matches) return;
      const fin = ul.scrollLeft >= ul.scrollWidth - ul.clientWidth - 2;
      const suivant = fin ? 0 : (courant() + 1) % items().length;
      dernierAuto = Date.now();
      ul.scrollTo({ left: items()[suivant].offsetLeft - debut(), behavior: "smooth" });
    };
    const surDefilement = () => {
      setActif(courant());
      // Un défilement qui ne vient pas du carrousel lui-même : quelqu'un le fait glisser.
      if (Date.now() - dernierAuto > 900) arreter();
    };
    const surSortie = () => arreter();
    const surEntree = () => arreter(true);

    const minuteur = setInterval(avancer, PAUSE_AFFICHE);
    const vu = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0.5 });
    vu.observe(ul);
    ul.addEventListener("scroll", surDefilement, { passive: true });
    ul.addEventListener("pointerenter", surEntree);
    ul.addEventListener("pointerleave", surSortie);
    ul.addEventListener("pointerdown", surEntree);
    ul.addEventListener("pointerup", surSortie);
    ul.addEventListener("focusin", surEntree);
    ul.addEventListener("focusout", surSortie);
    return () => {
      clearInterval(minuteur);
      clearTimeout(reprise);
      vu.disconnect();
      ul.removeEventListener("scroll", surDefilement);
      ul.removeEventListener("pointerenter", surEntree);
      ul.removeEventListener("pointerleave", surSortie);
      ul.removeEventListener("pointerdown", surEntree);
      ul.removeEventListener("pointerup", surSortie);
      ul.removeEventListener("focusin", surEntree);
      ul.removeEventListener("focusout", surSortie);
    };
  }, []);

  const aller = (sens: 1 | -1) => {
    const ul = liste.current;
    if (!ul) return;
    const items = Array.from(ul.children) as HTMLElement[];
    const i = Math.max(0, Math.min(items.length - 1, actif + sens));
    const debut = parseFloat(getComputedStyle(ul).scrollPaddingInlineStart) || 0;
    ul.scrollTo({ left: items[i].offsetLeft - debut, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  return (
    <>
      <div className="rangee-jeux-tete">
        {titre}
        <span className="carrousel-points" aria-hidden="true">
          {Array.from({ length: nombre }, (_, i) => (
            <i key={i} data-actif={i === actif || undefined} />
          ))}
        </span>
        <span className="carrousel-fleches">
          <button type="button" className="rond" aria-label="Jeu précédent" onClick={() => aller(-1)}>
            <Icone nom="gauche" />
          </button>
          <button type="button" className="rond" aria-label="Jeu suivant" onClick={() => aller(1)}>
            <Icone nom="droite" />
          </button>
        </span>
        {fin}
      </div>
      <ul ref={liste} className="carrousel-jeux">
        {children}
      </ul>
    </>
  );
}
