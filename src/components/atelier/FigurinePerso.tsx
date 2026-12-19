"use client";

import { useEffect, useRef, useState, type PointerEvent as EvenementPointeur } from "react";
import { type Apparence, reglages } from "@/lib/atelier";
import { portraitFigurine } from "@/lib/figurines";
import { type Cadrage, creerMoteur } from "./moteur";

/** Cadrage de la vitrine du profil (toile 3 de large pour 4 de haut) : la figurine entière, à la taille des figurines de la bande. */
export const CADRAGE_VITRINE: Cadrage = { T: [0, 1.12, 0], O: [0, 0.55, 7.5], Z: 2.45 };
const REPOS = -0.35;
const PAR_PIXEL = 0.013;

/**
 * Une figurine faite dans l'atelier, dans la vitrine du profil : dessinée en direct par le moteur de l'atelier
 * (src/components/atelier/moteur.ts). Elle tourne au doigt et saute quand on la touche. Sans 3D : son portrait.
 */
export function FigurinePerso({ id, apparence, saut }: { id: string; apparence: Apparence; saut: number }) {
  const toile = useRef<HTMLCanvasElement>(null);
  const boite = useRef<HTMLDivElement>(null);
  const anim = useRef<HTMLDivElement>(null);
  const [sans3d, setSans3d] = useState(false);
  const [prete, setPrete] = useState(false);
  const vue = useRef({ angle: REPOS, vitesse: 0, tenu: false, etat: "a-faire" as "a-faire" | "flou" | "lisser" | "fini" });
  const reglagesActuels = useRef(reglages(apparence));
  const depart = useRef<{ x: number; y: number; t: number; dernier: number } | null>(null);

  function sauter() {
    const a = anim.current;
    if (!a) return;
    a.classList.remove("saute");
    void a.offsetWidth;
    a.classList.add("saute");
  }
  useEffect(() => {
    if (saut) sauter();
  }, [saut]);

  useEffect(() => {
    reglagesActuels.current = reglages(apparence);
    vue.current.etat = "a-faire";
  }, [apparence]);

  useEffect(() => {
    const c = toile.current;
    if (!c) return;
    const m = creerMoteur(c);
    if (!m) {
      setSans3d(true);
      return;
    }
    const v = vue.current;
    const net = Math.min(devicePixelRatio || 1, 2);
    let image = 0;
    function boucle() {
      image = requestAnimationFrame(boucle);
      const compile = m!.etat();
      if (compile === "echec") {
        cancelAnimationFrame(image);
        setSans3d(true);
        return;
      }
      if (compile !== "pret") return;
      let bouge = false;
      if (!v.tenu && Math.abs(v.vitesse) > 0.0005) {
        v.angle += v.vitesse;
        v.vitesse *= 0.92;
        bouge = true;
        v.etat = "a-faire";
      }
      const vite = v.tenu || bouge;
      if (v.etat === "flou" && !vite) v.etat = "a-faire";
      if (v.etat === "fini" || v.etat === "flou") return;
      const b = boite.current?.getBoundingClientRect();
      if (!b || !c) return;
      const e = vite ? Math.max(1, net * 0.6) : net;
      const w = Math.round(b.width * e);
      const h = Math.round(b.height * e);
      if (c.width !== w || c.height !== h) {
        c.width = w;
        c.height = h;
      }
      const seconde = v.etat === "lisser";
      m!.dessiner(reglagesActuels.current, CADRAGE_VITRINE, v.angle, seconde ? 1 : 0);
      v.etat = vite ? "flou" : seconde ? "fini" : "lisser";
      setPrete(true);
    }
    image = requestAnimationFrame(boucle);
    const ro = new ResizeObserver(() => (v.etat = "a-faire"));
    if (boite.current) ro.observe(boite.current);
    const perdu = (ev: Event) => {
      ev.preventDefault();
      setSans3d(true);
    };
    c.addEventListener("webglcontextlost", perdu);
    return () => {
      cancelAnimationFrame(image);
      ro.disconnect();
      c.removeEventListener("webglcontextlost", perdu);
      m.liberer();
    };
  }, []);

  function appuyer(e: EvenementPointeur<HTMLDivElement>) {
    depart.current = { x: e.clientX, y: e.clientY, t: performance.now(), dernier: e.clientX };
    vue.current.tenu = true;
    vue.current.vitesse = 0;
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function bouger(e: EvenementPointeur<HTMLDivElement>) {
    const d = depart.current;
    if (!d) return;
    const dx = e.clientX - d.dernier;
    vue.current.angle += dx * PAR_PIXEL;
    vue.current.vitesse = dx * PAR_PIXEL;
    vue.current.etat = "a-faire";
    d.dernier = e.clientX;
  }
  function lacher(e: EvenementPointeur<HTMLDivElement>) {
    const d = depart.current;
    depart.current = null;
    vue.current.tenu = false;
    vue.current.etat = "a-faire";
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) vue.current.vitesse = 0;
    if (d && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 8 && performance.now() - d.t < 450) sauter();
  }

  return (
    <div
      ref={boite}
      className={`pf-figurine${prete || sans3d ? " prete" : ""}`}
      role="img"
      tabIndex={0}
      aria-label="Ta figurine. Glisse pour la faire tourner, touche-la pour la faire sauter."
      onPointerDown={appuyer}
      onPointerMove={bouger}
      onPointerUp={lacher}
      onPointerCancel={() => {
        depart.current = null;
        vue.current.tenu = false;
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          vue.current.vitesse = e.key === "ArrowLeft" ? -0.12 : 0.12;
        } else if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          sauter();
        }
      }}
    >
      <div ref={anim} className="pf-anim" onAnimationEnd={(e) => e.currentTarget.classList.remove("saute")}>
        <div className="pf-corps">
          {sans3d ? (
            // eslint-disable-next-line @next/next/no-img-element -- le portrait, quand l'appareil n'a pas la 3D
            <img src={portraitFigurine(id, 512)} alt="" width={512} height={512} draggable={false} />
          ) : (
            <canvas ref={toile} aria-hidden="true" />
          )}
        </div>
      </div>
    </div>
  );
}
