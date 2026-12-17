/* eslint-disable @next/next/no-img-element -- têtes de la bande, 96 px */
import Link from "next/link";
import { Icone } from "@/components/ui/Icone";
import { FIGURINES_BANDE, teteFigurine, type ResumeTierlistDTO } from "@/lib/tierlist";

const RANGS = ["S", "A", "B", "C", "D"] as const;

const classements = (n: number) => (n === 0 ? "À toi de commencer" : n === 1 ? "1 classement" : `${n} classements`);

/**
 * Le widget de la Tierlist sur l'accueil : une petite ardoise vide, la bande qui attend d'être classée,
 * et la tierlist de la bande à jouer tout de suite. Sans tierlist de la bande (ou sans base), il mène à la rubrique.
 * Liens chargés au toucher, comme dans le menu : le code de la Tierlist ne pèse pas sur l'accueil.
 */
export function WidgetTierlist({ tierlists }: { tierlists: ResumeTierlistDTO[] | null }) {
  const bande = tierlists?.find((t) => t.famille === "Les membres") ?? null;
  return (
    <section className="widget-tl" aria-labelledby="widget-tl-titre">
      <div className="widget-tl-tete">
        <p className="widget-sur">Tierlist</p>
        <h2 id="widget-tl-titre">{bande?.titre ?? "Classe ce que tu veux"}</h2>
        <p className="widget-tl-compte">{bande ? classements(bande.nbClassements) : "De S à D, puis partage"}</p>
      </div>
      <div className="widget-tl-ardoise" aria-hidden="true">
        {RANGS.map((r, i) => (
          <span key={r} className="widget-tl-rang" data-n={i}>
            <b>{r}</b>
          </span>
        ))}
        <span className="widget-tl-foule">
          {FIGURINES_BANDE.map((f) => (
            <img key={f} src={teteFigurine(f)} alt="" width={40} height={40} loading="lazy" />
          ))}
        </span>
      </div>
      <div className="widget-tl-actions">
        <Link href={bande ? `/tierlist/${bande.id}` : "/tierlist/creer"} prefetch={false} className="bouton craie">
          {bande ? "Classer" : "Créer"}
        </Link>
        <Link href="/tierlist" prefetch={false} className="bouton texte widget-tl-toutes">
          <Icone nom="liste" />
          <span className="widget-mot">Toutes les tierlists</span>
        </Link>
      </div>
    </section>
  );
}
