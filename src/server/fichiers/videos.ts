import "server-only";
import { spawn } from "node:child_process";
import { stat } from "node:fs/promises";
import { vignetteDepuis } from "./images";
import { registre, type LigneFichier } from "./registre";
import { cheminAbsolu, supprimer } from "./stockage";

/**
 * Vidéos : une file d'attente les réduit avec ffmpeg, une à la fois : 720p, H.264 et AAC (lisible partout),
 * 60 secondes au plus (le reste est coupé, la vidéo n'est jamais refusée), sans métadonnées.
 */
const DUREE_MAX = "60";
const LIMITE_MS = 10 * 60_000;

/** Lance un programme ; renvoie sa sortie, ou lève une erreur (code de sortie, délai dépassé). */
function executer(programme: string, args: string[], limiteMs = LIMITE_MS): Promise<Buffer> {
  return new Promise((resoudre, rejeter) => {
    const p = spawn(programme, args, { stdio: ["ignore", "pipe", "pipe"] });
    const sortie: Buffer[] = [];
    let erreurs = "";
    const minuteur = setTimeout(() => p.kill("SIGKILL"), limiteMs);
    p.stdout.on("data", (m: Buffer) => sortie.push(m));
    p.stderr.on("data", (m: Buffer) => (erreurs = (erreurs + m.toString()).slice(-2000)));
    p.on("error", (e) => {
      clearTimeout(minuteur);
      rejeter(e);
    });
    p.on("close", (code, signal) => {
      clearTimeout(minuteur);
      if (code === 0) resoudre(Buffer.concat(sortie));
      else rejeter(new Error(`${programme} : ${signal ?? code} ${erreurs}`));
    });
  });
}

// Seul le lecteur MP4/MOV d'ffmpeg est utilisé, et seulement sur des fichiers locaux.
const LECTURE = ["-nostdin", "-hide_banner", "-loglevel", "error", "-protocol_whitelist", "file"];

async function reduire(l: LigneFichier) {
  const sortie = `videos/${l.id}.mp4`;
  const vignette = `videos/${l.id}-v.webp`;
  try {
    await executer("ffmpeg", [
      ...LECTURE,
      ...["-f", "mov", "-i", cheminAbsolu(l.chemin), "-t", DUREE_MAX],
      ...["-map", "0:v:0", "-map", "0:a:0?", "-map_metadata", "-1", "-map_chapters", "-1", "-sn", "-dn"],
      // 720 pixels sur le petit côté, sans agrandir ; dimensions paires (exigées par H.264).
      ...["-vf", "scale=w='if(gt(iw,ih),-2,min(720,iw))':h='if(gt(iw,ih),min(720,ih),-2)',format=yuv420p"],
      ...["-c:v", "libx264", "-preset", "veryfast", "-crf", "26", "-threads", "1"],
      ...["-c:a", "aac", "-b:a", "128k", "-ac", "2", "-movflags", "+faststart", "-y", cheminAbsolu(sortie)],
    ]);
    const image = async (seconde: string) =>
      executer("ffmpeg", [...LECTURE, "-ss", seconde, "-i", cheminAbsolu(sortie), "-frames:v", "1", "-f", "image2pipe", "-c:v", "png", "pipe:1"], 60_000);
    let png = await image("0.5");
    if (!png.length) png = await image("0");
    await vignetteDepuis(png, vignette);
    const dimensions = (
      await executer("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0:s=x", cheminAbsolu(sortie)], 60_000)
    )
      .toString()
      .trim()
      .split("x")
      .map(Number);
    await registre().modifier(l.id, {
      chemin: sortie,
      cheminVignette: vignette,
      mime: "video/mp4",
      taille: (await stat(cheminAbsolu(sortie))).size,
      largeur: dimensions[0] || null,
      hauteur: dimensions[1] || null,
      pret: true,
    });
    await supprimer(l.chemin);
  } catch (e) {
    console.error(`Vidéo ${l.id} : réduction impossible.`, e instanceof Error ? e.message.slice(0, 500) : e);
    await supprimer(sortie, vignette, l.chemin);
    await registre().modifier(l.id, { echoue: true });
  }
}

type EtatFile = { enCours: Promise<void> | null; encore: boolean };
const CLE = Symbol.for("minax.fichiers.videos");
const etat = (): EtatFile => {
  const g = globalThis as typeof globalThis & { [CLE]?: EtatFile };
  return (g[CLE] ??= { enCours: null, encore: false });
};

/** Réduit les vidéos en attente, une à la fois. Sans effet si la file tourne déjà (elle les verra). */
export function relancerVideos(): Promise<void> {
  const e = etat();
  if (e.enCours) {
    e.encore = true;
    return e.enCours;
  }
  e.enCours = (async () => {
    try {
      do {
        e.encore = false;
        for (const l of await registre().enAttente()) await reduire(l);
      } while (e.encore);
    } catch (erreur) {
      console.error("File des vidéos interrompue.", erreur);
    } finally {
      e.enCours = null;
    }
  })();
  return e.enCours;
}
