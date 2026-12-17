const ROMAINS = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];

/**
 * Le nom d'une édition en lettres d'enseigne, comme sur l'affiche 2026 : « THE JUNGLES », un tampon rond avec le
 * numéro de l'édition en chiffres romains posé sur le coin du titre (II pour la 2e, choix A du PO le 17/12 ;
 * rien pour la 1re), et l'année sur son étiquette.
 * Les lecteurs d'écran entendent « The Jungles 2026, 2e édition ».
 */
export function NomEdition({ nom, annee, numero, Balise = "h2", id }: { nom: string; annee: number; numero?: number | null; Balise?: "h1" | "h2" | "b"; id?: string }) {
  const mots = nom.split(" ");
  const dernier = mots.pop() ?? "";
  const tampon = numero && numero >= 2 ? (ROMAINS[numero] ?? String(numero)) : "";
  return (
    <span className="nom-edition">
      <Balise id={id} className="affiche-nom">
        {mots.length ? `${mots.join(" ")} ` : ""}
        <span className="nom-edition-fin">
          {dernier}
          {tampon && (
            <span className="nom-edition-tampon" aria-hidden="true">
              <span>{tampon}</span>
            </span>
          )}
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
