/* eslint-disable @next/next/no-img-element -- portrait fixe servi par notre serveur */
import Link from "next/link";
import { portraitFigurine } from "@/lib/figurines";
import { Icone } from "@/components/ui/Icone";
import { vitrine } from "@/server/lecture/edition";
import { mesRecaps } from "@/server/lecture/recap";

/**
 * Profil : « Mes récaps », une petite affiche jaune par édition où j'ai répondu, ma figurine qui dépasse.
 * L'édition en cours, tant qu'elle n'a pas de récap, attend en pointillés. Rien s'il n'y a ni l'un ni l'autre.
 */
export async function MesRecaps({ figurine }: { figurine: string }) {
  const [r, courante] = await Promise.all([mesRecaps(), vitrine()]);
  const recaps = r.ok ? r.donnees : [];
  const attend = courante && courante.phase !== "publiee" && !recaps.some((e) => e.editionId === courante.id) ? courante : null;
  if (!recaps.length && !attend) return null;
  return (
    <section className="pf-partie" aria-labelledby="mes-recaps">
      <h2 id="mes-recaps" className="section">
        Mes récaps
      </h2>
      <div className="pf-rangee">
        {attend && (
          <div className="pf-affichette attend">
            <span className="pf-sur">The Jungles</span>
            <span className="pf-annee">{attend.annee}</span>
            <span className="pf-pied">Après la cérémonie</span>
          </div>
        )}
        {recaps.map((e) => (
          <Link key={e.editionId} href={`/recap/${encodeURIComponent(e.editionId)}?depuis=profil`} className="pf-affichette" aria-label={`Mon récap ${e.nom}`}>
            <span className="pf-sur">The Jungles</span>
            <img src={portraitFigurine(figurine, 256)} alt="" width={96} height={96} loading="lazy" />
            <span className="pf-annee">{e.annee}</span>
            <span className="pf-pied">
              Mon récap
              <Icone nom="droite" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
