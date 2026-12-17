"use client";

import { useEffect, useRef, useState } from "react";
import type { Scene, Tete } from "@/components/site/tetes3d";
import corps from "./corps.json";
import phrases from "./phrases.json";

/** Une phrase culte et le membre qui la dit. La liste est dans `phrases.json` : un membre (id de la bande) et sa phrase. */
type Replique = { membre: string; phrase: string };
const REPLIQUES = phrases as Replique[];

/** Cadrage d'une figurine entière, debout, dans une toile en portrait (3 de large pour 4 de haut). */
const CADRE = { hauteur: 0.02, zoom: 4.85 };
const BALANCE = 0.38; // rad : la figurine se tourne un peu à gauche et à droite
const PERIODE = 5200; // ms pour un aller-retour

/**
 * Sur le côté de l'affiche, un membre de la bande en vrai modèle 3D, dessiné en direct, qui lâche sa phrase.
 * Un toucher passe à la réplique suivante. Le modèle ne se charge qu'une fois la page affichée.
 * Sans 3D sur l'appareil : la photo de la figurine. Mouvements réduits : elle reste immobile.
 */
export function Figurine() {
  const toile = useRef<HTMLCanvasElement>(null);
  const [rang, setRang] = useState<number | null>(null);
  const [prete, setPrete] = useState(false);
  const [sans3d, setSans3d] = useState(false);
  const [parle, setParle] = useState(0);

  // Au hasard à chaque visite, une fois la page chargée.
  useEffect(() => {
    let attente = 0;
    const partir = () => {
      attente = window.setTimeout(() => setRang(Math.floor(Math.random() * REPLIQUES.length)), 150);
    };
    if (document.readyState === "complete") partir();
    else window.addEventListener("load", partir, { once: true });
    return () => {
      clearTimeout(attente);
      window.removeEventListener("load", partir);
    };
  }, []);

  const replique = rang === null ? null : REPLIQUES[rang];

  useEffect(() => {
    const c = toile.current;
    if (!c || !replique || sans3d) return;
    const calme = matchMedia("(prefers-reduced-motion: reduce)");
    const arret = new AbortController();
    let scene: Scene | null = null;
    let modele: Tete | null = null;
    let boucle = 0;
    let debut = 0;

    function dessiner(t: number) {
      if (!scene || !modele || !c) return;
      const largeur = Math.round(c.clientWidth * Math.min(devicePixelRatio || 1, 2));
      const hauteur = Math.round((largeur * 4) / 3);
      debut ||= t;
      const angle = calme.matches ? 0.3 : 0.3 + BALANCE * Math.sin(((t - debut) / PERIODE) * 2 * Math.PI);
      scene.effacer(largeur, hauteur);
      scene.dessiner(modele, -angle, 1);
    }
    function image(t: number) {
      dessiner(t);
      if (!calme.matches) boucle = requestAnimationFrame(image);
    }
    function lancer() {
      cancelAnimationFrame(boucle);
      boucle = requestAnimationFrame(image);
    }

    setPrete(false);
    void import("@/components/site/tetes3d").then(async ({ creerScene }) => {
      if (arret.signal.aborted) return;
      scene = creerScene(c, CADRE);
      if (!scene) return setSans3d(true);
      try {
        modele = await scene.charger(`/bande/corps/${replique.membre}.corps?v=${corps.version}`, arret.signal);
      } catch {
        if (!arret.signal.aborted) setSans3d(true);
        return;
      }
      await new Promise((ok) => setTimeout(ok, 0)); // le premier dessin, dans un temps à part
      if (arret.signal.aborted) return;
      setPrete(true);
      lancer();
    }, () => setSans3d(true));
    calme.addEventListener("change", lancer);
    return () => {
      arret.abort();
      cancelAnimationFrame(boucle);
      calme.removeEventListener("change", lancer);
      scene?.fermer();
    };
  }, [replique, sans3d]);

  function suivante() {
    if (rang === null) return;
    setParle((p) => p + 1);
    if (REPLIQUES.length > 1) setRang((rang + 1) % REPLIQUES.length);
  }

  return (
    <div className={`perso${prete || sans3d ? " prete" : ""}`}>
      <button type="button" className="perso-bouton" onClick={suivante} aria-label="Une autre phrase de la bande">
        {sans3d && replique ? (
          // eslint-disable-next-line @next/next/no-img-element -- photo de la figurine, quand l'appareil n'a pas la 3D
          <img src={`/bande/figurines/${replique.membre}.webp`} alt="" width={176} height={176} />
        ) : (
          <canvas key={replique?.membre ?? "vide"} ref={toile} aria-hidden="true" />
        )}
      </button>
      <p className="phrase" aria-live="polite">
        {replique && (prete || sans3d) ? <span key={`${rang}-${parle}`}>{replique.phrase}</span> : null}
      </p>
    </div>
  );
}
