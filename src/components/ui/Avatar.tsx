import type { MembreDTO } from "@/lib/types";
import { portraitFigurine, srcSetFigurine } from "@/lib/figurines";

const LARGEUR = { petite: "32px", grande: "48px", xl: "4.5rem" } as const;

/**
 * Une personne : le portrait de sa figurine dans son rond (`.tete`), la tête peut dépasser par le haut.
 * Le rond est un vrai cercle (anneau de sélection compris) ; l'image du portrait est calée sur lui.
 */
/** `tampon` : le contrat sur cette personne a été rempli il y a moins de 7 jours (docs/briefs/contrat.md). */
export function Avatar({ membre, grande = false, taille, tampon = false }: { membre: Pick<MembreDTO, "figurine">; grande?: boolean; taille?: "xl"; tampon?: boolean }) {
  const classe = `tete avatar${grande ? " grande" : ""}${taille ? ` ${taille}` : ""}${tampon ? " tamponne" : ""}`;
  return (
    <span className={classe} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element -- petites images fixes servies par notre serveur */}
      <img
        src={portraitFigurine(membre.figurine, 128)}
        srcSet={srcSetFigurine(membre.figurine)}
        sizes={`calc(${LARGEUR[taille ?? (grande ? "grande" : "petite")]} * 1.25)`}
        alt=""
        draggable={false}
      />
    </span>
  );
}

/** Le portrait d'une figurine en grand (affiche d'un nommé, pochette), sur son disque. */
export function PortraitFigurine({ figurine, className = "", taille = 512 }: { figurine: string; className?: string; taille?: 256 | 512 }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- images fixes servies par notre serveur
    <img src={portraitFigurine(figurine, taille)} alt="" draggable={false} className={`${className} portrait-figurine`.trim()} />
  );
}
