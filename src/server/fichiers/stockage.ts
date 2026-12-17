import "server-only";
import { randomUUID } from "node:crypto";
import { createWriteStream } from "node:fs";
import { mkdir, open, rename, rm } from "node:fs/promises";
import path from "node:path";
import { Readable, Transform } from "node:stream";
import { pipeline } from "node:stream/promises";
import { modeSimulation } from "../mode";

/** Rangement sur le disque du serveur : chemins choisis par le serveur seul, jamais par le navigateur. */

export const TAILLE_MAX = 100 * 1024 * 1024;
const FORME_CHEMIN = /^(images|videos|attente|envois)\/[0-9a-f-]{36}(-v)?(\.webp|\.mp4)?$/;

export function dossierFichiers(): string {
  const dossier = process.env.DOSSIER_FICHIERS;
  if (dossier) return path.resolve(dossier);
  if (!modeSimulation()) throw new Error("DOSSIER_FICHIERS est obligatoire en ligne.");
  return path.resolve("donnees/fichiers");
}

/** Chemin absolu d'un fichier rangé ; refuse tout chemin qui n'a pas la forme prévue. */
export function cheminAbsolu(relatif: string): string {
  if (!FORME_CHEMIN.test(relatif)) throw new Error("Chemin de fichier inattendu.");
  return path.join(dossierFichiers(), relatif);
}

export async function preparerDossiers(): Promise<void> {
  for (const d of ["images", "videos", "attente", "envois"]) await mkdir(path.join(dossierFichiers(), d), { recursive: true });
}

export class TropGros extends Error {}

/** Recopie un envoi sur le disque, en s'arrêtant au-delà de la limite. Renvoie le chemin relatif et la taille. */
export async function recevoir(flux: ReadableStream<Uint8Array>): Promise<{ chemin: string; taille: number }> {
  await preparerDossiers();
  const chemin = `envois/${randomUUID()}`;
  let taille = 0;
  const compteur = new Transform({
    transform(morceau: Buffer, _enc, suite) {
      taille += morceau.length;
      suite(taille > TAILLE_MAX ? new TropGros() : null, morceau);
    },
  });
  try {
    await pipeline(Readable.fromWeb(flux as never), compteur, createWriteStream(cheminAbsolu(chemin), { flags: "wx", mode: 0o600 }));
  } catch (e) {
    await supprimer(chemin);
    throw e;
  }
  return { chemin, taille };
}

/** Les premiers octets d'un fichier (pour reconnaître son format). */
export async function debut(relatif: string, n = 64): Promise<Buffer> {
  const f = await open(cheminAbsolu(relatif), "r");
  try {
    const tampon = Buffer.alloc(n);
    const { bytesRead } = await f.read(tampon, 0, n, 0);
    return tampon.subarray(0, bytesRead);
  } finally {
    await f.close();
  }
}

export async function deplacer(de: string, vers: string): Promise<void> {
  await rename(cheminAbsolu(de), cheminAbsolu(vers));
}

export async function supprimer(...relatifs: (string | null | undefined)[]): Promise<void> {
  for (const r of relatifs) if (r) await rm(cheminAbsolu(r), { force: true });
}
