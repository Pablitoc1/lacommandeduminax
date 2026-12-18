import "@/styles/recap-profil.css";
import Link from "next/link";
import { Icone } from "@/components/ui/Icone";
import { mesRecaps } from "@/server/lecture/recap";

/** Profil : « Mes récaps », une ligne par édition où j'ai répondu (son paquet de cartes). Rien s'il n'y en a pas encore. */
export async function MesRecaps() {
  const r = await mesRecaps();
  if (!r.ok || !r.donnees.length) return null;
  return (
    <section className="pile-serree" aria-labelledby="mes-recaps">
      <h2 id="mes-recaps" className="section">
        Mes récaps
      </h2>
      <ul className="r-liste">
        {r.donnees.map((e) => (
          <li key={e.editionId}>
            <Link href={`/recap/${encodeURIComponent(e.editionId)}?depuis=profil`} className="r-ticket">
              <span className="mini" aria-hidden="true">
                {e.annee}
              </span>
              <span>
                <b>Mon récap</b>
                <small>{e.nom}</small>
              </span>
              <Icone nom="droite" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
