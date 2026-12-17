import "@/styles/recap-profil.css";
import Link from "next/link";
import { Icone } from "@/components/ui/Icone";
import { mesRecaps } from "@/server/lecture/recap";
import { editionNumero } from "./contenu";

/** Profil : « Mes récaps », une ligne par édition où j'ai répondu. Rien s'il n'y en a pas encore. */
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
                <b>Mon année {e.annee}</b>
                <small>
                  {e.nom} · {editionNumero(e.numero)}
                </small>
              </span>
              <Icone nom="droite" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
