import "server-only";
import { randomUUID } from "node:crypto";
import type { Id, MediaRef, Resultat } from "@/lib/types";
import { echec, ok } from "../resultat";
import { reconnaitreFormat } from "./format";
import { reduirePhoto } from "./images";
import { mediaRef } from "./references";
import { registre, type LigneFichier } from "./registre";
import { cheminAbsolu, debut, deplacer, recevoir, supprimer, TAILLE_MAX, TropGros } from "./stockage";
import { relancerVideos } from "./videos";

/** Photos et vidéos : envoi, références pour les écrans, lecture. */

/** Reçoit un envoi (le corps brut de la requête). Photo : réduite tout de suite. Vidéo : mise en file d'attente. */
export async function envoyer(proprietaireId: Id, flux: ReadableStream<Uint8Array>): Promise<Resultat<MediaRef>> {
  let envoi: { chemin: string; taille: number };
  try {
    envoi = await recevoir(flux);
  } catch (e) {
    if (e instanceof TropGros) return echec("FICHIER_REFUSE", `${TAILLE_MAX / 1024 / 1024} Mo au maximum par envoi.`);
    throw e;
  }
  if (!envoi.taille) {
    await supprimer(envoi.chemin);
    return echec("INVALIDE", "Fichier vide.");
  }
  const format = reconnaitreFormat(await debut(envoi.chemin));
  const id = randomUUID();
  if (!format) {
    await supprimer(envoi.chemin);
    return echec("FICHIER_REFUSE", "Format non pris en charge : photo JPEG, PNG, WebP ou AVIF, vidéo MP4 ou MOV.");
  }
  if (format === "video") {
    const chemin = `attente/${id}`;
    await deplacer(envoi.chemin, chemin);
    const fiche = { id, proprietaireId, type: "video" as const, mime: "video/quicktime", chemin, cheminVignette: null, taille: envoi.taille, largeur: null, hauteur: null, pret: false, echoue: false };
    await registre().ajouter(fiche);
    void relancerVideos();
    return ok(mediaRef(fiche));
  }
  const chemin = `images/${id}.webp`;
  const cheminVignette = `images/${id}-v.webp`;
  try {
    const photo = await reduirePhoto(envoi.chemin, chemin, cheminVignette);
    const fiche = { id, proprietaireId, type: "image" as const, mime: "image/webp", chemin, cheminVignette, ...photo, pret: true, echoue: false };
    await registre().ajouter(fiche);
    return ok(mediaRef(fiche));
  } catch {
    await supprimer(chemin, cheminVignette);
    return echec(
      "FICHIER_REFUSE",
      format === "heic" ? "Photo HEIC illisible : choisis « Le plus compatible » dans les réglages de l'appareil photo." : "Image illisible.",
    );
  } finally {
    await supprimer(envoi.chemin);
  }
}

/** Références des fichiers utilisables (une vidéo échouée disparaît). Relance la file si une vidéo attend. */
export async function medias(ids: readonly Id[]): Promise<Map<Id, MediaRef>> {
  if (!ids.length) return new Map();
  const lignes = (await registre().lire([...new Set(ids)])).filter((l) => !l.echoue);
  if (lignes.some((l) => !l.pret)) void relancerVideos();
  return new Map(lignes.map((l) => [l.id, mediaRef(l)]));
}

/** Un fichier envoyé par ce compte, encore utilisable, éventuellement d'un type donné. */
export async function fichierDe(id: Id, proprietaireId: Id, type?: LigneFichier["type"]): Promise<LigneFichier | null> {
  const [l] = await registre().lire([id]);
  if (!l || l.echoue || l.proprietaireId !== proprietaireId || (type && l.type !== type)) return null;
  return l;
}

/** Ce qu'il faut pour servir un fichier prêt : chemin sur le disque et type. */
export async function aServir(id: Id, vignette: boolean): Promise<{ chemin: string; mime: string } | null> {
  const [l] = await registre().lire([id]);
  if (!l || l.echoue || !l.pret) return null;
  const relatif = vignette ? l.cheminVignette : l.chemin;
  if (!relatif) return null;
  return { chemin: cheminAbsolu(relatif), mime: vignette ? "image/webp" : l.mime };
}
