/* eslint-disable @next/next/no-img-element -- petites images déjà réduites (têtes 96 px, pochettes relayées par notre serveur) */
import { TEINTES_MOTS, grandeFigurine, teteFigurine, type CarteDTO } from "@/lib/tierlist";

/** L'image d'une carte : la tête de la figurine, la pochette, ou le titre en gros sur sa couleur. */
export function Visuel({ carte, grand = false, className = "" }: { carte: Pick<CarteDTO, "genre" | "titre" | "figurine" | "image" | "teinte">; grand?: boolean; className?: string }) {
  if (carte.genre === "bande" && carte.figurine) {
    return <img className={`tl-tete ${className}`} src={grand ? grandeFigurine(carte.figurine) : teteFigurine(carte.figurine)} alt="" width={grand ? 176 : 96} height={grand ? 176 : 96} loading="lazy" decoding="async" />;
  }
  if (carte.genre === "oeuvre" && carte.image) {
    return <img className={className} src={carte.image} alt="" width={grand ? 300 : 100} height={grand ? 300 : 100} loading="lazy" decoding="async" />;
  }
  // Sans image : le titre en gros au milieu, d'autant plus gros qu'il est court.
  const [fond, texte] = TEINTES_MOTS[carte.teinte] ?? TEINTES_MOTS[0];
  const n = carte.titre.length;
  const taille = n <= 5 ? 30 : n <= 9 ? 22 : n <= 16 ? 17 : n <= 28 ? 13 : 11;
  return (
    <span className={`tl-mot ${className}`} style={{ background: fond, color: texte, ["--t" as string]: `${taille}cqmin` }} lang="fr">
      <span>{carte.titre}</span>
    </span>
  );
}
