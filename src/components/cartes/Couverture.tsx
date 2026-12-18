import type { CSSProperties } from "react";
import type { MarqueCarte, OeuvreCarte } from "@/lib/types";
import { teinteDe } from "@/components/jungles/couverture";
import { imageCandidat, nomCandidat } from "@/components/libelles";

const CLASSE_FORME = { portrait: "kc-portrait", carre: "kc-carre", cercle: "kc-cercle" } as const;
const longueur = (t: string) => (t.length <= 6 ? "court" : t.length <= 14 ? "moyen" : "long");
/** La lettre d'une vignette sans affiche : la première, sans l'article. */
const lettre = (t: string) => (t.replace(/^(the |le |la |les |l')/i, "")[0] ?? "").toUpperCase();

export const estGagnant = (m: MarqueCarte | null | undefined) => !!m?.or;

/**
 * La couverture d'une œuvre sur une carte : la vraie affiche, le portrait pour un membre, sinon une couleur tirée du titre
 * et le titre en gros au milieu (règle du 17/12). `mini` : une vignette, avec la première lettre seulement.
 * Le tampon « 1er » se pose sur la couverture d'une œuvre gagnante (`marque.or`), sauf en vignette.
 */
export function Couverture({ oeuvre, mini = false, carre = false, style }: { oeuvre: OeuvreCarte; mini?: boolean; carre?: boolean; style?: CSSProperties }) {
  const c = oeuvre.candidat;
  const nom = nomCandidat(c);
  const image = imageCandidat(c);
  const forme = carre ? "carre" : oeuvre.forme;
  return (
    <span className={`kc-cov ${CLASSE_FORME[forme]}${mini ? " kc-mini" : ""}`} style={{ ...teinteDe(nom), ...style }}>
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element -- images servies par notre serveur, déjà réduites
        <img src={mini || forme !== "portrait" ? image.urlVignette : image.url} alt="" loading="lazy" decoding="async" className={c.genre === "membre" ? "kc-fig" : undefined} />
      ) : (
        <span className={`kc-ct ${longueur(nom)}`} aria-hidden="true">
          {mini ? lettre(nom) : nom}
        </span>
      )}
      {!mini && estGagnant(oeuvre.marque) && (
        <span className="kc-gagne" aria-hidden="true">
          1er
        </span>
      )}
    </span>
  );
}
