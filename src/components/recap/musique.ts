"use client";

import { useSyncExternalStore } from "react";

/**
 * La musique du récap : un extrait par chapitre, enchaînés en fondu (1,2 s), qui tournent en boucle.
 * Deux lecteurs branchés sur WebAudio : l'un monte pendant que l'autre descend (le volume d'un lecteur
 * ne se règle pas sur iPhone, un gain WebAudio oui). Les extraits viennent de notre serveur (`/api/catalogue/extrait`),
 * comme partout sur le site. Rien ne joue avant un geste de la personne (`deverrouiller`).
 */

export type Piste = { cle: string; titre: string; sousTitre: string | null };
type Etat = { piste: Piste | null; muet: boolean; pret: boolean };

const FONDU = 1.2;
const VOLUME = 0.8;

let ctx: AudioContext | null = null;
const voix: { el: HTMLAudioElement; gain: GainNode | null }[] = [];
let actif = 0;
let etat: Etat = { piste: null, muet: false, pret: false };
const abonnes = new Set<() => void>();
const changer = (suite: Partial<Etat>) => {
  etat = { ...etat, ...suite };
  abonnes.forEach((f) => f());
};

/** Un silence d'un dixième de seconde, pour débloquer les deux lecteurs dans le même geste. */
function silence(): string {
  const n = 800;
  const buf = new DataView(new ArrayBuffer(44 + n));
  const txt = (o: number, s: string) => [...s].forEach((c, i) => buf.setUint8(o + i, c.charCodeAt(0)));
  txt(0, "RIFF");
  buf.setUint32(4, 36 + n, true);
  txt(8, "WAVEfmt ");
  buf.setUint32(16, 16, true);
  buf.setUint16(20, 1, true);
  buf.setUint16(22, 1, true);
  buf.setUint32(24, 8000, true);
  buf.setUint32(28, 8000, true);
  buf.setUint16(32, 1, true);
  buf.setUint16(34, 8, true);
  txt(36, "data");
  buf.setUint32(40, n, true);
  for (let i = 0; i < n; i++) buf.setUint8(44 + i, 128);
  let bin = "";
  new Uint8Array(buf.buffer).forEach((b) => (bin += String.fromCharCode(b)));
  return `data:audio/wav;base64,${btoa(bin)}`;
}

function regler(v: (typeof voix)[number], cible: number) {
  if (v.gain && ctx) {
    const t = ctx.currentTime;
    v.gain.gain.cancelScheduledValues(t);
    v.gain.gain.setValueAtTime(v.gain.gain.value, t);
    v.gain.gain.linearRampToValueAtTime(cible, t + FONDU);
  } else {
    v.el.volume = cible;
  }
  if (cible === 0) {
    const el = v.el;
    window.setTimeout(() => {
      if ((v.gain ? v.gain.gain.value : el.volume) < 0.01) el.pause();
    }, FONDU * 1000 + 100);
  }
}

/** À appeler dans un geste (toucher « Lancer », un écran) : prépare les deux lecteurs. */
export function deverrouiller(): void {
  if (!voix.length) {
    try {
      ctx = new AudioContext();
    } catch {
      ctx = null;
    }
    for (let i = 0; i < 2; i++) {
      const el = new Audio();
      el.loop = true;
      el.preload = "auto";
      let gain: GainNode | null = null;
      if (ctx) {
        try {
          gain = ctx.createGain();
          gain.gain.value = 0;
          ctx.createMediaElementSource(el).connect(gain).connect(ctx.destination);
        } catch {
          gain = null;
        }
      }
      voix.push({ el, gain });
    }
    const vide = silence();
    for (const v of voix) {
      v.el.src = vide;
      v.el.play().catch(() => {});
    }
    changer({ pret: true });
  }
  void ctx?.resume();
}

/** Le morceau du chapitre ; null : plus de musique. Le même morceau continue sans repartir. */
export function jouer(piste: Piste | null): void {
  if (piste?.cle === etat.piste?.cle) return;
  changer({ piste });
  if (!voix.length) return;
  regler(voix[actif], 0);
  if (!piste || etat.muet) return;
  actif = 1 - actif;
  const v = voix[actif];
  v.el.src = `/api/catalogue/extrait?cle=${encodeURIComponent(piste.cle)}`;
  if (v.gain) v.gain.gain.value = 0;
  else v.el.volume = 0;
  v.el.play().then(
    () => regler(v, VOLUME),
    () => {},
  );
}

export function basculerMuet(): void {
  const muet = !etat.muet;
  const piste = etat.piste;
  changer({ muet });
  if (muet) voix.forEach((v) => regler(v, 0));
  else if (piste) {
    changer({ piste: null });
    jouer(piste);
  }
}

/** En quittant le récap : tout s'arrête. */
export function couper(): void {
  for (const v of voix) {
    v.el.pause();
    if (v.gain) v.gain.gain.value = 0;
  }
  changer({ piste: null });
}

const sAbonner = (f: () => void) => {
  abonnes.add(f);
  return () => abonnes.delete(f);
};
const ARRET: Etat = { piste: null, muet: false, pret: false };
export function useMusique(): Etat {
  return useSyncExternalStore(
    sAbonner,
    () => etat,
    () => ARRET,
  );
}
