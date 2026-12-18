/**
 * Le moteur du son, commun à tout le site : un seul contexte audio, fabriqué dans le navigateur
 * (aucun fichier son, aucun service extérieur). Deux voies : la musique d'ambiance et les effets,
 * chacune avec son volume (src/components/son/reglages.ts).
 *
 * Le navigateur n'autorise le son qu'après un geste : le contexte naît au premier toucher ou à la
 * première touche du clavier. Onglet caché : tout se met en pause. Sur iPhone, le son est « d'ambiance » :
 * il se mêle à la musique déjà lancée (Spotify, Discord) sans la couper, et respecte le bouton silencieux.
 */
import { reglages, suivreReglages, type ReglagesSon } from "./reglages";

/** Chaque voie a son écho (entrée `echo…`), qui passe par son volume. */
type Voies = { c: AudioContext; musique: GainNode; effets: GainNode; echoMusique: AudioNode; echoEffets: AudioNode };

let voies: Voies | null = null;
let deverrouille = false;
const attenuations = new Set<string>();
let attenue = false;
const auReveil = new Set<() => void>();

/** Le volume réel de chaque voie : le réglage (0 à 1) sur une courbe douce, l'oreille n'entendant pas en ligne droite. */
const courbe = (v: number) => v * v;
const NIVEAU_MUSIQUE = 0.45;
const NIVEAU_EFFETS = 0.5;

/** Un écho de petite salle (le comptoir), fabriqué avec du bruit qui s'éteint. */
function salle(c: AudioContext, duree = 1.8): ConvolverNode {
  const n = Math.floor(c.sampleRate * duree);
  const tampon = c.createBuffer(2, n, c.sampleRate);
  for (let canal = 0; canal < 2; canal++) {
    const d = tampon.getChannelData(canal);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2);
  }
  const conv = c.createConvolver();
  conv.buffer = tampon;
  return conv;
}

function creer(): Voies | null {
  if (typeof window === "undefined" || !("AudioContext" in window)) return null;
  // Safari 16.4+ : « ambient » laisse jouer la musique des autres applis et suit le bouton silencieux.
  const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
  if (session) {
    try {
      session.type = "ambient";
    } catch {
      /* pas réglable : tant pis */
    }
  }
  const c = new AudioContext({ latencyHint: "interactive" });
  const sortie = c.createDynamicsCompressor();
  sortie.threshold.value = -14;
  sortie.ratio.value = 4;
  sortie.connect(c.destination);

  const musique = c.createGain();
  musique.gain.value = 0;
  musique.connect(sortie);
  const effets = c.createGain();
  effets.gain.value = 0;
  effets.connect(sortie);
  const echoMusique = salle(c, 2.4);
  echoMusique.connect(musique);
  const echoEffets = salle(c, 1.4);
  echoEffets.connect(effets);

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) void c.suspend();
    else void c.resume().then(() => auReveil.forEach((f) => f()));
  });
  return { c, musique, effets, echoMusique, echoEffets };
}

/** À appeler dans un geste de la personne : ouvre le son pour toute la visite. */
export function deverrouiller() {
  const premier = !deverrouille;
  deverrouille = true;
  if (!voies) {
    voies = creer();
    if (voies) suivreReglages(() => appliquer());
  }
  if (!voies || document.hidden) return;
  const pret = () => {
    appliquer();
    auReveil.forEach((f) => f());
  };
  // « interrupted » (appel sur iPhone) ou « suspended » : on relance dans ce geste.
  if (voies.c.state !== "running") void voies.c.resume().then(pret);
  else if (premier) pret();
}

/** Le contexte, s'il est ouvert (sinon rien ne sonne : pas encore de geste). */
export function voiesAudio(): Voies | null {
  if (!deverrouille || !voies || voies.c.state !== "running") return null;
  return voies;
}

/** Prévient quand le son reprend (premier geste, retour sur l'onglet). */
export function auDemarrage(rappel: () => void) {
  auReveil.add(rappel);
  return () => auReveil.delete(rappel);
}

/** Règle les volumes des deux voies, en douceur. */
export function appliquer(r: ReglagesSon = reglages()) {
  if (!voies) return;
  const t = voies.c.currentTime;
  const m = r.musique ? courbe(r.volumeMusique) * NIVEAU_MUSIQUE * (attenue ? 0.12 : 1) : 0;
  const e = r.effets ? courbe(r.volumeEffets) * NIVEAU_EFFETS : 0;
  voies.musique.gain.cancelScheduledValues(t);
  voies.musique.gain.setTargetAtTime(m, t, attenue ? 0.15 : 0.6);
  voies.effets.gain.cancelScheduledValues(t);
  voies.effets.gain.setTargetAtTime(e, t, 0.05);
}

/** Pendant un extrait musical ou une vidéo (`source`), l'ambiance se fait toute petite. */
export function attenuer(source: string, oui: boolean) {
  if (oui) attenuations.add(source);
  else attenuations.delete(source);
  if (attenue === attenuations.size > 0) return;
  attenue = attenuations.size > 0;
  appliquer();
}
