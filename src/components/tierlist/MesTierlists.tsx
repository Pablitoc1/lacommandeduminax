import "@/styles/tierlist.css";
import Link from "next/link";
import { Icone } from "@/components/ui/Icone";
import { mesTierlists } from "@/server/tierlist/lecture";
import { Planche } from "./Planche";

/** Profil : les tierlists que j'ai créées, en rangée, puis « Créer ». */
export async function MesTierlists() {
  const r = await mesTierlists();
  const liste = r.ok ? r.donnees : [];
  return (
    <section className="pf-partie" aria-labelledby="mes-tierlists">
      <h2 id="mes-tierlists" className="section">
        Mes Tierlists
      </h2>
      <div className="pf-rangee">
        {liste.map((t) => (
          <Planche key={t.id} t={t} parMoi={false} />
        ))}
        <Link href="/tierlist/creer" className="pf-creer" prefetch={false}>
          <span className="rond" aria-hidden="true">
            <Icone nom="plus" />
          </span>
          <b>Créer</b>
        </Link>
      </div>
    </section>
  );
}
