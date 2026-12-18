import Link from "next/link";
import type { ResumeTierlistDTO } from "@/lib/tierlist";
import { Visuel } from "./Visuel";

const personnes = (n: number) => (n === 0 ? "Personne encore" : n === 1 ? "1 personne" : `${n} personnes`);

/** Une tierlist en vignette : ses premières cartes sur l'ardoise, son titre, qui l'a classée. Liste des Tierlist et profil. */
export function Planche({ t, parMoi = t.deMoi }: { t: ResumeTierlistDTO; parMoi?: boolean }) {
  return (
    <Link href={`/tierlist/${t.id}`} className="tl-planche">
      <span className="tl-mosaique" aria-hidden="true">
        {t.apercu.map((c) => (
          <Visuel key={c.id} carte={c} />
        ))}
      </span>
      <b>{t.titre}</b>
      <span className="doux">{parMoi ? `Par toi · ${personnes(t.nbClassements)}` : personnes(t.nbClassements)}</span>
    </Link>
  );
}

export { personnes };
