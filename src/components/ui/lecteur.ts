"use client";

import { useSyncExternalStore } from "react";
import { attenuer } from "@/components/son/moteur";

/**
 * Le lecteur des extraits musicaux, commun à tout le site : un seul son à la fois.
 * Il ne joue qu'après un geste (toucher, clic) ; jouer le même son l'arrête.
 * Le son vient toujours de notre serveur (`/api/catalogue/extrait`), qui le relaie depuis Deezer.
 */

export type Morceau = { cle: string; titre: string; sousTitre: string | null; image: string | null };
export type EtatLecture = { morceau: Morceau | null; etat: "arret" | "chargement" | "lecture" | "erreur"; progres: number; joue: string | null };

let audio: HTMLAudioElement | null = null;
let etat: EtatLecture = { morceau: null, etat: "arret", progres: 0, joue: null };
const abonnes = new Set<() => void>();
const ARRET: EtatLecture = { morceau: null, etat: "arret", progres: 0, joue: null };

function changer(suite: Partial<EtatLecture>) {
  etat = { ...etat, ...suite };
  attenuer("extrait", etat.morceau !== null && etat.etat !== "erreur");
  abonnes.forEach((f) => f());
}

function lecteurAudio(): HTMLAudioElement {
  if (audio) return audio;
  audio = new Audio();
  audio.preload = "auto";
  audio.addEventListener("playing", () => changer({ etat: "lecture" }));
  audio.addEventListener("waiting", () => changer({ etat: "chargement" }));
  audio.addEventListener("timeupdate", () => {
    if (audio && audio.duration) changer({ progres: Math.min(1, audio.currentTime / audio.duration) });
  });
  audio.addEventListener("ended", () => changer({ ...ARRET }));
  audio.addEventListener("error", () => {
    if (etat.morceau) changer({ etat: "erreur" });
  });
  return audio;
}

/** Joue l'extrait d'une œuvre (à appeler dans le geste de la personne). Le même : on arrête. */
export function jouer(morceau: Morceau): void {
  if (etat.morceau?.cle === morceau.cle && etat.etat !== "erreur") return arreter();
  const a = lecteurAudio();
  a.pause();
  a.src = `/api/catalogue/extrait?cle=${encodeURIComponent(morceau.cle)}`;
  a.volume = 0.85;
  changer({ morceau, etat: "chargement", progres: 0, joue: null });
  a.play().catch(() => {
    if (etat.morceau?.cle === morceau.cle) changer({ etat: "erreur" });
  });
  // Pour un artiste ou un album, le titre vraiment joué (son plus connu) s'affiche dès qu'on le connaît.
  if (!morceau.cle.includes(":son:")) {
    fetch(`/api/catalogue/extrait?cle=${encodeURIComponent(morceau.cle)}&infos=1`)
      .then((r) => (r.ok ? (r.json() as Promise<{ titre: string }>) : null))
      .then((r) => {
        if (r && etat.morceau?.cle === morceau.cle) changer({ joue: r.titre });
      })
      .catch(() => {});
  }
}

/** Joue l'extrait, sauf s'il est déjà en cours (choisir un artiste fait entendre son titre le plus connu). */
export function ecouter(morceau: Morceau): void {
  if (etat.morceau?.cle === morceau.cle && etat.etat !== "erreur") return;
  jouer(morceau);
}

export function arreter(): void {
  if (audio) {
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
  }
  if (etat.morceau) changer({ ...ARRET });
}

function sAbonner(f: () => void) {
  abonnes.add(f);
  return () => abonnes.delete(f);
}

export function useLecture(): EtatLecture {
  return useSyncExternalStore(
    sAbonner,
    () => etat,
    () => ARRET,
  );
}
