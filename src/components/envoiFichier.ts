"use client";

import type { MediaRef, Resultat } from "@/lib/types";

const COTE_MAX = 1600;

/** Réduit une photo à 1600 px avant l'envoi (plus rapide en 4G). Le serveur la réduit de toute façon. */
async function reduire(fichier: File): Promise<Blob> {
  if (!fichier.type.startsWith("image/") || fichier.type === "image/gif") return fichier;
  try {
    const image = await createImageBitmap(fichier, { imageOrientation: "from-image" });
    const echelle = Math.min(1, COTE_MAX / Math.max(image.width, image.height));
    if (echelle === 1 && fichier.size < 2_000_000) return fichier;
    const toile = document.createElement("canvas");
    toile.width = Math.round(image.width * echelle);
    toile.height = Math.round(image.height * echelle);
    toile.getContext("2d")?.drawImage(image, 0, 0, toile.width, toile.height);
    const blob = await new Promise<Blob | null>((ok) => toile.toBlob(ok, "image/jpeg", 0.88));
    return blob ?? fichier;
  } catch {
    return fichier;
  }
}

/** Envoie une photo ou une vidéo à notre serveur (`POST /api/fichiers`, fichier brut). */
export async function envoyerFichier(fichier: File): Promise<Resultat<MediaRef>> {
  try {
    const corps = await reduire(fichier);
    const reponse = await fetch("/api/fichiers", { method: "POST", body: corps });
    return (await reponse.json()) as Resultat<MediaRef>;
  } catch {
    return { ok: false, erreur: "FICHIER_REFUSE", message: "Envoi impossible. Vérifie ta connexion." };
  }
}
