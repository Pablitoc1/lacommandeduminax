import type { PersonneContrat, SorteContrat } from "@/lib/contrat";
import { PortraitFigurine } from "@/components/ui/Avatar";

export type Tampon = "secret" | "rempli" | "rate" | "attente";
const TEXTE_TAMPON: Record<Tampon, string> = { secret: "Secret", rempli: "Rempli", rate: "Raté", attente: "En attente" };

/** Met en valeur ce qui est entre guillemets dans une mission (« Est-ce que t'as une tour ? »). */
export function Mission({ texte }: { texte: string }) {
  const morceaux = texte.split(/(«[^»]*»)/);
  return (
    <>
      {morceaux.map((m, i) =>
        m.startsWith("«") ? (
          <mark key={i} className="ct-surligne">
            {m}
          </mark>
        ) : (
          m
        ),
      )}
    </>
  );
}

/**
 * Le contrat, sur son papier : la sorte, la cible, la mission, et le tampon.
 * Le même dessin sert au bureau du tueur, au widget de l'accueil et aux contrats que la bande tranche.
 */
export function Carte({
  sorte,
  cible,
  mission,
  tampon,
  pied,
  compacte = false,
}: {
  sorte: SorteContrat;
  cible: PersonneContrat;
  mission: string;
  tampon: Tampon;
  pied?: [string, string];
  compacte?: boolean;
}) {
  return (
    <article className={`ct-carte${compacte ? " compacte" : ""}`} data-tampon={tampon} aria-label={`Contrat sur ${cible.nom}`}>
      <span className="ct-tampon" aria-hidden={tampon === "secret" ? true : undefined}>
        {TEXTE_TAMPON[tampon]}
      </span>
      <span className="ct-sorte">{sorte === "site" ? "Sur le site" : "Vraie vie"}</span>
      <p className="ct-etiquette">Cible</p>
      <div className="ct-cible">
        <PortraitFigurine figurine={cible.figurine} taille={256} className="ct-portrait" />
        <b>{cible.nom}</b>
      </div>
      <p className="ct-etiquette ct-filet">Mission</p>
      <p className="ct-mission">
        <Mission texte={mission} />
      </p>
      {pied && (
        <p className="ct-pied">
          <span suppressHydrationWarning>{pied[0]}</span>
          <span>{pied[1]}</span>
        </p>
      )}
    </article>
  );
}
