import type { CSSProperties } from "react";
import type { ParticipationDTO } from "@/lib/types";
import { Avatar } from "@/components/ui/Avatar";

/** Qui a fait combien dans l'étape en cours (jamais le contenu) : chaque tête dans un anneau qui se remplit. */
export function Participation({ participation }: { participation: ParticipationDTO }) {
  if (participation.total === 0) return null;
  const tries = [...participation.participants].sort((a, b) => b.faites - a.faites);
  const finis = tries.filter((p) => p.faites >= participation.total).length;
  return (
    <section className="pile-serree">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="section">Participation</h2>
        <span className="petit doux">
          {finis} / {tries.length} ont fini
        </span>
      </div>
      <ul className="participation">
        {tries.map((p) => {
          const part = Math.min(1, p.faites / participation.total);
          return (
            <li key={p.membre.compteId} aria-label={`${p.membre.nomAffiche} : ${p.faites} sur ${participation.total}`}>
              <span className={`anneau${part >= 1 ? " plein" : ""}`} style={{ "--p": part } as CSSProperties} aria-hidden="true">
                <Avatar membre={p.membre} grande />
              </span>
              <b className="truncate" aria-hidden="true">
                {p.membre.nomAffiche}
              </b>
              <span className="petit doux" aria-hidden="true">
                {p.faites} / {participation.total}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
