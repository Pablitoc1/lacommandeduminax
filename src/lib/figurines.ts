/**
 * L'avatar de chaque compte est une figurine 3D, jamais une photo (décision du PO du 17/12) :
 * celle que chacun choisit (une de la bande, ou la base, neutre, encore à peindre ; plusieurs comptes peuvent avoir la même).
 * Partout (profil, en-tête, awards, récap), on montre le même portrait standard de sa tête
 * (public/bande/portraits/, fait par docs/design/comptoir/figurines/portraits.mjs).
 *
 * Personnalisation (plus tard) : couleurs, accessoires ajoutés ou retirés. Elle s'ajoutera à la figurine du compte
 * sans changer ce contrat : seules `portraitFigurine` et `imageFigurine` sauront alors trouver le portrait
 * personnalisé. Voir docs/architecture/avatar-figurine.md.
 */
import type { ImageRef } from "./types";
import bande from "../components/site/bande.json";
import { figurineActuelle, figurineDuNom, type Prenoms } from "./bande";

/** Les figurines de la bande (une par membre). */
export const FIGURINES: readonly string[] = bande.ids;

/** La figurine de base : celle de tous les inscrits qui ne sont pas dans la bande. */
export const FIGURINE_BASE = "base";

/** Une figurine qu'un compte peut prendre : un membre de la bande, ou la base. */
export function estFigurine(id: string): boolean {
  return id === FIGURINE_BASE || FIGURINES.includes(id);
}

/**
 * L'adresse d'une image de la bande (`/bande/...`), avec l'empreinte des images (?v=, calculée par next.config.ts).
 * Ces images sont gardées un an par les navigateurs : sans elle, une figurine refaite resterait l'ancienne.
 */
export function imageBande(chemin: string): string {
  const v = process.env.BANDE_VERSION;
  return v ? `${chemin}?v=${v}` : chemin;
}

/** Le chemin d'une image de la bande, sans l'empreinte : pour la relire sur le disque. */
export function sansVersion(url: string): string {
  return url.replace(/\?v=[0-9a-f]+$/, "");
}

const TAILLES = [128, 256, 512] as const;
type Taille = (typeof TAILLES)[number];

/** Le portrait rond d'une figurine, à une taille (128, 256 ou 512 px de côté). La tête peut dépasser du rond par le haut. */
export function portraitFigurine(id: string, taille: Taille = 256): string {
  return imageBande(`/bande/portraits/${id}-${taille}.webp`);
}

/** Les trois tailles du portrait, pour `srcSet` : le navigateur prend la plus petite qui reste nette. */
export function srcSetFigurine(id: string): string {
  return TAILLES.map((t) => `${portraitFigurine(id, t)} ${t}w`).join(", ");
}

/** Le portrait d'une figurine, comme une image : grand (512) et vignette (256). */
export function imageFigurine(id: string): ImageRef {
  return { url: portraitFigurine(id, 512), urlVignette: portraitFigurine(id, 256), largeur: 512, hauteur: 512 };
}

/**
 * La figurine d'un compte : celle qu'il a choisie (`compte.figurine`, « base » compris),
 * sinon celle de la bande qui porte son pseudo (rôle ou prénom de BANDE_PRENOMS), sinon la base.
 */
export function figurineDuCompte(prenoms: Prenoms, choisie: string | null | undefined, identifiant: string | null | undefined): string {
  if (choisie === FIGURINE_BASE) return FIGURINE_BASE;
  return figurineActuelle(prenoms, choisie) ?? figurineDuNom(prenoms, identifiant) ?? FIGURINE_BASE;
}
