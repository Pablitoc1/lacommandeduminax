import type { CSSProperties } from "react";

/**
 * Le nom d'une édition en lettres d'enseigne, comme sur l'affiche 2026 : « THE JUNGLES », puis le numéro de l'édition
 * en traits juste à côté du titre (II pour la 2e, le PO le 17/12), et l'année sur son étiquette.
 * Les lecteurs d'écran entendent « The Jungles 2026, 2e édition ».
 */
export function NomEdition({ nom, annee, numero, Balise = "h2", id }: { nom: string; annee: number; numero?: number | null; Balise?: "h1" | "h2" | "b"; id?: string }) {
  const mots = nom.split(" ");
  const dernier = mots.pop() ?? "";
  const traits = numero && numero > 0 ? Math.min(numero, 6) : 0;
  return (
    <span className="nom-edition">
      <Balise id={id} className="affiche-nom">
        {mots.length ? `${mots.join(" ")} ` : ""}
        <span className="nom-edition-fin">
          {dernier}
          {traits > 0 && <span className="nom-edition-traits" style={{ "--traits": traits } as CSSProperties} aria-hidden="true" />}
        </span>
        <span className="cache">
          {" "}
          {annee}
          {numero ? `, ${numero === 1 ? "1re" : `${numero}e`} édition` : ""}
        </span>
      </Balise>
      <span className="affiche-annee" aria-hidden="true">
        {annee}
      </span>
    </span>
  );
}
