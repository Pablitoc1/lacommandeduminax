import type { Id, ImageRef, MediaRef } from "@/lib/types";

/** Adresses des fichiers pour les écrans (toujours servies par notre serveur, membres connectés seulement). */
type Fiche = { id: Id; type: "image" | "video"; pret: boolean; largeur: number | null; hauteur: number | null };

const url = (id: Id) => `/api/fichiers/${id}`;

export function mediaRef(l: Fiche): MediaRef {
  return { id: l.id, type: l.type, url: url(l.id), vignette: `${url(l.id)}?taille=vignette`, pret: l.pret };
}

export function imageRef(l: Pick<Fiche, "id" | "largeur" | "hauteur">): ImageRef {
  return { url: url(l.id), urlVignette: `${url(l.id)}?taille=vignette`, largeur: l.largeur ?? 0, hauteur: l.hauteur ?? 0 };
}
