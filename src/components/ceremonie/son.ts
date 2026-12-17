/**
 * Les sons de la cérémonie, fabriqués dans le navigateur (aucun fichier, aucun service) :
 * un tic par chiffre du compte à rebours, la sonnette de service quand une cloche se lève.
 */
let contexte: AudioContext | null = null;

function ctx(): AudioContext | null {
  if (typeof window === "undefined" || !("AudioContext" in window)) return null;
  contexte ??= new AudioContext();
  if (contexte.state === "suspended") void contexte.resume();
  return contexte;
}

/** Une note qui s'éteint : `frequence` en Hz, `duree` en secondes. */
function note(c: AudioContext, frequence: number, debut: number, duree: number, volume: number, forme: OscillatorType = "sine") {
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = forme;
  osc.frequency.value = frequence;
  gain.gain.setValueAtTime(0, debut);
  gain.gain.linearRampToValueAtTime(volume, debut + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.0001, debut + duree);
  osc.connect(gain).connect(c.destination);
  osc.start(debut);
  osc.stop(debut + duree + 0.05);
}

/** La sonnette du comptoir : une frappe métallique et ses harmoniques. */
function sonnette(c: AudioContext, t: number, volume: number) {
  for (const [f, v, d] of [
    [2093, 1, 1.6],
    [2637, 0.45, 1.2],
    [4186, 0.25, 0.7],
    [5588, 0.12, 0.4],
  ] as const) {
    note(c, f, t, d, volume * v);
  }
}

export type Son = "tic" | "place" | "gagnant";

export function jouer(son: Son) {
  const c = ctx();
  if (!c) return;
  const t = c.currentTime + 0.01;
  if (son === "tic") note(c, 880, t, 0.12, 0.12, "triangle");
  else if (son === "place") sonnette(c, t, 0.12);
  else {
    // Deux coups de sonnette, puis un accord qui tient.
    sonnette(c, t, 0.14);
    sonnette(c, t + 0.16, 0.14);
    for (const f of [523.25, 659.25, 783.99, 1046.5]) note(c, f, t + 0.3, 1.8, 0.05, "triangle");
  }
}
