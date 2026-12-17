import "server-only";

/**
 * Faux extrait pour la simulation (développement seulement) : une petite mélodie de 8 secondes,
 * différente pour chaque œuvre, fabriquée ici en WAV. Rien n'est demandé à Deezer.
 */
export function extraitSimule(cle: string): Uint8Array {
  let h = 0;
  for (const c of cle) h = (h * 31 + c.charCodeAt(0)) | 0;
  const frequence = 11025;
  const duree = 8;
  const n = frequence * duree;
  const gamme = [0, 2, 4, 7, 9, 12, 14, 16];
  const base = 196 * 2 ** ((Math.abs(h) % 7) / 12);
  const notes = Array.from({ length: 16 }, (_, i) => base * 2 ** (gamme[(Math.abs(h >> i) + i * 3) % gamme.length] / 12));
  const tampon = new ArrayBuffer(44 + n * 2);
  const v = new DataView(tampon);
  const ecrire = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  ecrire(0, "RIFF");
  v.setUint32(4, 36 + n * 2, true);
  ecrire(8, "WAVEfmt ");
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, frequence, true);
  v.setUint32(28, frequence * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  ecrire(36, "data");
  v.setUint32(40, n * 2, true);
  const parNote = n / notes.length;
  for (let i = 0; i < n; i++) {
    const k = Math.floor(i / parNote);
    const t = (i % parNote) / frequence;
    const enveloppe = Math.min(1, t * 40) * Math.exp(-t * 4);
    const s = Math.sin(2 * Math.PI * notes[k] * (i / frequence)) * 0.6 + Math.sin(4 * Math.PI * notes[k] * (i / frequence)) * 0.15;
    v.setInt16(44 + i * 2, Math.round(s * enveloppe * 12000), true);
  }
  return new Uint8Array(tampon);
}
