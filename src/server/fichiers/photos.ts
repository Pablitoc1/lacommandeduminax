import "server-only";
import { and, eq } from "drizzle-orm";
import type { ImageRef } from "@/lib/types";
import { compte, fichier } from "../../../db/schema";
import { imageFigurine } from "@/lib/figurines";
import { figurineActuelle } from "@/lib/bande";
import { prenomsBande } from "../bande";
import { imageRef } from "./references";

/** Photo de profil dans une requête sur `compte` : `.leftJoin(fichier, jointurePhoto)` et `...colonnesPhoto`. */
export const jointurePhoto = and(eq(fichier.id, compte.photoId), eq(fichier.type, "image"), eq(fichier.echoue, false));
export const colonnesPhoto = { photoId: fichier.id, photoLargeur: fichier.largeur, photoHauteur: fichier.hauteur, figurine: compte.figurine };

type AvecPhoto = { photoId: string | null; photoLargeur: number | null; photoHauteur: number | null; figurine: string | null };

/** Retire les colonnes de la photo et les remplace par `photo` : la figurine choisie, sinon la photo envoyée. */
export function avecPhoto<T extends AvecPhoto>(l: T): Omit<T, keyof AvecPhoto> & { photo: ImageRef | null } {
  const { photoId, photoLargeur, photoHauteur, figurine, ...reste } = l;
  const f = figurineActuelle(prenomsBande(), figurine);
  if (f) return { ...reste, photo: imageFigurine(f) };
  return { ...reste, photo: photoId ? imageRef({ id: photoId, largeur: photoLargeur, hauteur: photoHauteur }) : null };
}
