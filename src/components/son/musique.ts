/**
 * La musique d'ambiance, jouée en direct par le navigateur (aucun fichier, 0 Ko à télécharger) :
 * une petite boucle lo-fi, piano électrique, basse ronde, batterie aux balais et craquements de vinyle.
 * Jamais tout à fait la même : chaque passage tire ses variations au hasard.
 *
 * Trois ambiances : le comptoir (le site), le jeu (les jeux, plus vive), les Jungles (les awards, jazz de salon
 * avec la cloche). On passe de l'une à l'autre en fondu.
 */
import { auDemarrage, voiesAudio } from "./moteur";
import { reglages, suivreReglages } from "./reglages";

export type Ambiance = "comptoir" | "jeu" | "jungles";

type Mesure = { accord: number[]; basse: number[] };
type Partition = {
  tempo: number;
  /** Part du croche-pointé (0 droit, 0,33 ternaire). */
  swing: number;
  mesures: Mesure[];
  clavier: "piano" | "marimba";
  /** Le clavier rejoue l'accord sur ces croches (hors la première), avec cette chance. */
  relances: [number, number][];
  /** Petite mélodie au-dessus, avec cette chance par croche. */
  melodie: number;
  grosseCaisse: number[];
  caisseClaire: number[];
  cloche: boolean;
  /** Filtre lo-fi : plus bas, plus feutré. */
  feutre: number;
};

// Hauteurs en notes MIDI (60 = do central). Basses : une note par temps (4 par mesure), 0 = silence.
const PARTITIONS: Record<Ambiance, Partition> = {
  comptoir: {
    tempo: 74,
    swing: 0.2,
    mesures: [
      { accord: [53, 57, 60, 64], basse: [38, 0, 0, 45] }, // Rém9
      { accord: [53, 57, 59, 64], basse: [43, 0, 0, 0] }, // Sol13
      { accord: [52, 55, 59, 62], basse: [36, 0, 43, 0] }, // Do maj9
      { accord: [55, 59, 60, 64], basse: [45, 0, 0, 40] }, // Lam9
      { accord: [57, 60, 64, 67], basse: [41, 0, 0, 48] }, // Fa maj9
      { accord: [52, 55, 59, 62], basse: [40, 0, 0, 0] }, // Mim7
      { accord: [53, 57, 60, 64], basse: [38, 0, 45, 0] }, // Rém9
      { accord: [55, 60, 62, 65], basse: [43, 0, 0, 42] }, // Sol7sus
    ],
    clavier: "piano",
    relances: [[3, 0.45], [6, 0.2]],
    melodie: 0.06,
    grosseCaisse: [0, 3, 4],
    caisseClaire: [2, 6],
    cloche: false,
    feutre: 1900,
  },
  jeu: {
    tempo: 98,
    swing: 0.12,
    mesures: [
      { accord: [53, 57, 60, 64], basse: [41, 53, 41, 48] }, // Fa maj7
      { accord: [58, 62, 65, 69], basse: [46, 58, 46, 53] }, // Si♭ maj7
      { accord: [55, 58, 62, 65], basse: [43, 55, 43, 50] }, // Solm7
      { accord: [52, 58, 60, 64], basse: [48, 60, 48, 43] }, // Do7
    ],
    clavier: "marimba",
    relances: [[2, 0.5], [5, 0.35]],
    melodie: 0.42,
    grosseCaisse: [0, 4, 5],
    caisseClaire: [2, 6],
    cloche: false,
    feutre: 3200,
  },
  jungles: {
    tempo: 86,
    swing: 0.28,
    mesures: [
      { accord: [52, 55, 59, 62], basse: [36, 40, 43, 44] }, // Do maj9, basse qui marche
      { accord: [55, 58, 61, 64], basse: [45, 49, 52, 51] }, // La7(♭9)
      { accord: [53, 57, 60, 64], basse: [50, 53, 57, 42] }, // Rém9
      { accord: [53, 57, 59, 64], basse: [43, 47, 50, 49] }, // Sol13
    ],
    clavier: "piano",
    relances: [[3, 0.35], [7, 0.2]],
    melodie: 0.14,
    grosseCaisse: [0, 4],
    caisseClaire: [2, 6],
    cloche: true,
    feutre: 2400,
  },
};

const hz = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);
const hasard = (a: number, b: number) => a + Math.random() * (b - a);

type Voies = NonNullable<ReturnType<typeof voiesAudio>>;

/** Une lecture en cours : sa partition, son mélange (pour les fondus), sa position. */
type Lecture = {
  ambiance: Ambiance;
  p: Partition;
  mix: GainNode;
  ondulation: AudioNode;
  vinyle: AudioBufferSourceNode;
  mesure: number;
  croche: number;
  prochaine: number;
};

let voulue: Ambiance | null = null;
let lecture: Lecture | null = null;
let minuterie: ReturnType<typeof setInterval> | null = null;
let installe = false;
let bruit: AudioBuffer | null = null;

function tamponBruit(c: AudioContext) {
  if (bruit && bruit.sampleRate === c.sampleRate) return bruit;
  bruit = c.createBuffer(1, c.sampleRate, c.sampleRate);
  const d = bruit.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return bruit;
}

/** Deux secondes de vinyle : un souffle à peine audible et quelques craquements. */
function vinyle(c: AudioContext) {
  const n = c.sampleRate * 2;
  const b = c.createBuffer(1, n, c.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * 0.012;
  for (let k = 0; k < 14; k++) {
    const i = Math.floor(Math.random() * (n - 40));
    const fort = hasard(0.15, 0.6) * (Math.random() < 0.2 ? 1.6 : 1);
    for (let j = 0; j < 30; j++) d[i + j] += fort * (Math.random() * 2 - 1) * Math.exp(-j / 6);
  }
  const src = c.createBufferSource();
  src.buffer = b;
  src.loop = true;
  return src;
}

function demarrer(v: Voies, ambiance: Ambiance): Lecture {
  const c = v.c;
  const p = PARTITIONS[ambiance];
  const mix = c.createGain();
  mix.gain.setValueAtTime(0, c.currentTime);
  mix.gain.linearRampToValueAtTime(1, c.currentTime + 2.5);
  const feutre = c.createBiquadFilter();
  feutre.type = "lowpass";
  feutre.frequency.value = p.feutre;
  feutre.Q.value = 0.5;
  mix.connect(feutre);
  feutre.connect(v.musique);
  const envoi = c.createGain();
  envoi.gain.value = 0.32;
  feutre.connect(envoi).connect(v.echoMusique);

  // Le « pleurage » des vieilles bandes : la hauteur des claviers ondule de quelques centièmes.
  const lfo = c.createOscillator();
  lfo.frequency.value = 0.35;
  const ampleur = c.createGain();
  ampleur.gain.value = 7;
  lfo.connect(ampleur);
  lfo.start();

  const craque = vinyle(c);
  const gv = c.createGain();
  gv.gain.value = 0.5;
  const passeHaut = c.createBiquadFilter();
  passeHaut.type = "highpass";
  passeHaut.frequency.value = 900;
  craque.connect(passeHaut).connect(gv).connect(mix);
  craque.start();
  craque.addEventListener("ended", () => lfo.stop());

  return { ambiance, p, mix, ondulation: ampleur, vinyle: craque, mesure: 0, croche: 0, prochaine: c.currentTime + 0.1 };
}

function arreterLecture(l: Lecture, fondu: number) {
  const c = l.mix.context as AudioContext;
  const t = c.currentTime;
  l.mix.gain.cancelScheduledValues(t);
  l.mix.gain.setValueAtTime(l.mix.gain.value, t);
  l.mix.gain.linearRampToValueAtTime(0, t + fondu);
  l.vinyle.stop(t + fondu + 0.1);
}

// --- Les instruments -------------------------------------------------------------------------

function partiel(l: Lecture, f: number, t: number, volume: number, tenue: number, forme: OscillatorType = "sine", onduler = true) {
  const c = l.mix.context as AudioContext;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = forme;
  o.frequency.value = f;
  if (onduler) l.ondulation.connect(o.detune);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(volume, t + 0.006);
  g.gain.setTargetAtTime(0, t + 0.006, tenue / 4);
  o.connect(g).connect(l.mix);
  o.start(t);
  o.stop(t + tenue + 0.1);
  o.addEventListener("ended", () => {
    if (onduler) l.ondulation.disconnect(o.detune);
  });
}

/** Piano électrique : la fondamentale qui tient, l'octave qui s'éteint vite, une petite lame métallique. */
function piano(l: Lecture, midi: number, t: number, force: number, tenue: number) {
  const f = hz(midi);
  partiel(l, f, t, 0.11 * force, tenue);
  partiel(l, f * 2.002, t, 0.035 * force, 0.5);
  partiel(l, f * 7.01, t, 0.006 * force, 0.09, "sine", false);
}

/** Marimba : une frappe de bois, courte et ronde. */
function marimba(l: Lecture, midi: number, t: number, force: number) {
  const f = hz(midi);
  partiel(l, f, t, 0.13 * force, 0.45, "sine", false);
  partiel(l, f * 3.98, t, 0.03 * force, 0.07, "sine", false);
}

function basse(l: Lecture, midi: number, t: number, duree: number) {
  const f = hz(midi);
  partiel(l, f, t, 0.26, duree, "sine", false);
  partiel(l, f * 2, t, 0.05, duree * 0.4, "triangle", false);
}

function grosseCaisse(l: Lecture, t: number, force: number) {
  const c = l.mix.context as AudioContext;
  const o = c.createOscillator();
  const g = c.createGain();
  o.frequency.setValueAtTime(120, t);
  o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.42 * force, t + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
  o.connect(g).connect(l.mix);
  o.start(t);
  o.stop(t + 0.35);
}

function frotte(l: Lecture, t: number, volume: number, duree: number, filtre: BiquadFilterType, f: number) {
  const c = l.mix.context as AudioContext;
  const s = c.createBufferSource();
  s.buffer = tamponBruit(c);
  const bq = c.createBiquadFilter();
  bq.type = filtre;
  bq.frequency.value = f;
  bq.Q.value = 0.9;
  const g = c.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(volume, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
  s.connect(bq).connect(g).connect(l.mix);
  s.start(t, Math.random() * 0.8);
  s.stop(t + duree + 0.05);
}

function clochette(l: Lecture, t: number) {
  partiel(l, 2093, t, 0.03, 2.2, "sine", false);
  partiel(l, 2637 * 1.004, t, 0.012, 1.4, "sine", false);
  partiel(l, 4186, t, 0.006, 0.6, "sine", false);
}

// --- Le chef d'orchestre ---------------------------------------------------------------------

/** Joue une croche (8 par mesure) au temps `t`. */
function jouerCroche(l: Lecture, t: number) {
  const { p, croche } = l;
  const m = p.mesures[l.mesure % p.mesures.length];
  const noire = 60 / p.tempo;

  // Clavier : l'accord en début de mesure, égrené comme une main, parfois relancé plus doucement.
  const relance = p.relances.find(([k]) => k === croche);
  if (croche === 0 || (relance && Math.random() < relance[1])) {
    const force = croche === 0 ? hasard(0.85, 1) : hasard(0.45, 0.65);
    const tenue = croche === 0 ? noire * 3.6 : noire * 1.6;
    m.accord.forEach((n, i) => {
      const quand = t + i * hasard(0.008, 0.022);
      if (p.clavier === "piano") piano(l, n, quand, force * hasard(0.85, 1.05), tenue);
      else marimba(l, n + 12, quand + (croche === 0 ? 0 : i * 0.05), force);
    });
  }

  // Mélodie : une note de l'accord, plus haut, de temps en temps.
  if (croche > 0 && Math.random() < p.melodie) {
    const n = m.accord[Math.floor(Math.random() * m.accord.length)] + (Math.random() < 0.5 ? 12 : 24);
    if (p.clavier === "marimba") marimba(l, n, t, hasard(0.5, 0.8));
    else piano(l, n, t, hasard(0.35, 0.55), noire * 1.5);
  }

  // Basse : sur les temps.
  if (croche % 2 === 0) {
    const n = m.basse[croche / 2];
    if (n) basse(l, n, t, p.clavier === "marimba" ? noire * 0.45 : noire * 0.95);
  }

  // Batterie aux balais : grosse caisse feutrée, caisse claire frottée, charleston sur chaque croche.
  if (p.grosseCaisse.includes(croche)) grosseCaisse(l, t, croche === 0 ? 1 : 0.65);
  if (p.caisseClaire.includes(croche)) frotte(l, t, 0.07, 0.16, "bandpass", 1900);
  frotte(l, t, croche % 2 === 0 ? 0.035 : 0.022, 0.035, "highpass", 7500);

  // Les Jungles : la cloche du comptoir, toutes les quatre mesures.
  if (p.cloche && croche === 0 && l.mesure % 4 === 0) clochette(l, t + noire * 2);
}

function planifier() {
  const v = voiesAudio();
  if (!v || !lecture) return;
  const c = v.c;
  if (lecture.prochaine < c.currentTime - 0.2) lecture.prochaine = c.currentTime + 0.05; // retour d'une pause
  while (lecture.prochaine < c.currentTime + 0.3) {
    jouerCroche(lecture, lecture.prochaine);
    const noire = 60 / lecture.p.tempo;
    const longue = lecture.croche % 2 === 0;
    lecture.prochaine += (noire / 2) * (longue ? 1 + lecture.p.swing : 1 - lecture.p.swing);
    lecture.croche = (lecture.croche + 1) % 8;
    if (lecture.croche === 0) lecture.mesure++;
  }
}

/** Met la lecture d'accord avec l'ambiance voulue et le réglage (musique allumée ou non). */
function accorder() {
  const v = voiesAudio();
  const r = reglages();
  const cible = r.musique && r.volumeMusique > 0 ? voulue : null;
  if (!v) return;
  if (lecture && lecture.ambiance !== cible) {
    arreterLecture(lecture, cible ? 1.2 : 0.8);
    lecture = null;
  }
  if (cible && !lecture) lecture = demarrer(v, cible);
  if (lecture && !minuterie) minuterie = setInterval(planifier, 90);
  if (!lecture && minuterie) {
    clearInterval(minuterie);
    minuterie = null;
  }
  planifier();
}

/** L'ambiance de la page (null : silence, la page a sa propre musique ou ses propres sons). */
export function choisirAmbiance(ambiance: Ambiance | null) {
  voulue = ambiance;
  if (!installe && typeof window !== "undefined") {
    installe = true;
    auDemarrage(accorder);
    suivreReglages(accorder);
  }
  accorder();
}

export const ambianceVoulue = () => voulue;
