"use client";

import { useEffect, useRef } from "react";

/** Les couleurs des awards : le jaune, l'encre, le blanc de l'assiette, l'argent de la cloche. */
const COULEURS = ["#1d1708", "#fcf3d8", "#ffffff", "#c9ccd0", "#e2c36c", "#8d7430"];

type Morceau = { x: number; y: number; vx: number; vy: number; a: number; va: number; l: number; h: number; c: string; vie: number };

/**
 * Une gerbe de confettis tirée depuis (x, y), en fractions de la scène. Change `tir` pour tirer à nouveau.
 * Rien n'est dessiné en mode « mouvements réduits ».
 */
export function Confettis({ tir, x = 0.5, y = 0.45 }: { tir: number; x?: number; y?: number }) {
  const toile = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = toile.current;
    if (!tir || !canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const c = canvas.getContext("2d");
    if (!c) return;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    const { width: L, height: H } = canvas.getBoundingClientRect();
    canvas.width = L * ratio;
    canvas.height = H * ratio;
    c.scale(ratio, ratio);
    const u = L / 100;
    const morceaux: Morceau[] = [];
    const gerbe = (ox: number, oy: number, n: number, angle: number, ecart: number, force: number) => {
      for (let i = 0; i < n; i++) {
        const dir = angle + (Math.random() - 0.5) * ecart;
        const v = force * (0.55 + Math.random() * 0.6) * u;
        morceaux.push({
          x: ox * L,
          y: oy * H,
          vx: Math.cos(dir) * v,
          vy: Math.sin(dir) * v,
          a: Math.random() * Math.PI,
          va: (Math.random() - 0.5) * 0.4,
          l: (0.5 + Math.random() * 0.7) * u,
          h: (0.25 + Math.random() * 0.35) * u,
          c: COULEURS[i % COULEURS.length],
          vie: 1,
        });
      }
    };
    // Une gerbe sur le gagnant, deux canons des coins du bas.
    gerbe(x, y, 140, -Math.PI / 2, Math.PI * 0.9, 1.5);
    gerbe(0, 1, 70, -Math.PI / 3, 0.5, 2.1);
    gerbe(1, 1, 70, (-2 * Math.PI) / 3, 0.5, 2.1);

    let image = 0;
    let avant = performance.now();
    const dessiner = (maintenant: number) => {
      const dt = Math.min(2, (maintenant - avant) / 16.7);
      avant = maintenant;
      c.clearRect(0, 0, L, H);
      let vivants = 0;
      for (const m of morceaux) {
        m.vy += 0.045 * u * dt;
        m.vx *= 0.985 ** dt;
        m.vy *= 0.985 ** dt;
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        m.a += m.va * dt;
        if (m.y > H * 0.7) m.vie -= 0.012 * dt;
        if (m.vie <= 0 || m.y > H + 20) continue;
        vivants++;
        c.save();
        c.globalAlpha = Math.max(0, m.vie);
        c.translate(m.x, m.y);
        c.rotate(m.a);
        // Le morceau tourne sur lui-même : sa largeur apparente bat.
        c.scale(1, Math.cos(m.a * 2));
        c.fillStyle = m.c;
        c.fillRect(-m.l / 2, -m.h / 2, m.l, m.h);
        c.restore();
      }
      if (vivants) image = requestAnimationFrame(dessiner);
      else c.clearRect(0, 0, L, H);
    };
    image = requestAnimationFrame(dessiner);
    return () => {
      cancelAnimationFrame(image);
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [tir, x, y]);

  return <canvas ref={toile} aria-hidden="true" className="confettis" />;
}
