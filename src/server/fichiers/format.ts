/** Reconnaît le format d'un fichier à ses premiers octets (jamais au nom ni au type annoncé). */
export type Format = "jpeg" | "png" | "webp" | "avif" | "heic" | "video";

export function reconnaitreFormat(o: Uint8Array): Format | null {
  const ascii = (debut: number, fin: number) => String.fromCharCode(...o.subarray(debut, fin));
  if (o[0] === 0xff && o[1] === 0xd8 && o[2] === 0xff) return "jpeg";
  if (ascii(0, 8) === "\x89PNG\r\n\x1a\n") return "png";
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "webp";
  // ISO BMFF (« ftyp ») : AVIF et HEIC pour les photos, MP4 et MOV pour les vidéos.
  if (ascii(4, 8) === "ftyp") {
    const marques = [ascii(8, 12), ...Array.from({ length: Math.max(0, Math.floor((Math.min(o.length, 64) - 16) / 4)) }, (_, i) => ascii(16 + i * 4, 20 + i * 4))];
    if (marques.some((m) => m === "avif" || m === "avis")) return "avif";
    if (marques.some((m) => ["heic", "heix", "heim", "heis", "mif1", "msf1"].includes(m))) return "heic";
    return "video";
  }
  // MOV ancien, sans « ftyp » en tête.
  if (["moov", "mdat", "wide", "free"].includes(ascii(4, 8))) return "video";
  return null;
}
