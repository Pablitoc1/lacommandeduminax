import type { InputHTMLAttributes, ReactNode, Ref } from "react";
import { Icone } from "./Icone";

/** Un champ du comptoir : l'étiquette, la saisie, l'aide ou l'erreur. */
export function Champ({
  id,
  etiquette,
  aide,
  erreur,
  icone,
  ...input
}: { id: string; etiquette: ReactNode; aide?: ReactNode; erreur?: string | null; icone?: ReactNode; ref?: Ref<HTMLInputElement> } & InputHTMLAttributes<HTMLInputElement>) {
  const idAide = aide || erreur ? `${id}-aide` : undefined;
  return (
    <div className={`champ${erreur ? " faux" : ""}`}>
      <label htmlFor={id}>{etiquette}</label>
      <div className="saisie">
        {icone}
        <input id={id} aria-invalid={erreur ? true : undefined} aria-describedby={idAide} {...input} />
      </div>
      {erreur ? (
        <p id={idAide} className="erreur">
          <Icone nom="alerte" />
          {erreur}
        </p>
      ) : aide ? (
        <p id={idAide} className="petit doux">
          {aide}
        </p>
      ) : null}
    </div>
  );
}
