const ROMAINS = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];

export type FormeNom = "carte" | "petit" | "grand" | "dos";

/**
 * « The Jungles » comme sur l'affiche : lettres d'enseigne, tampon rond du numéro d'édition (II dès la 2e, rien pour la 1re),
 * année en pastille. Une seule mention de l'édition par carte (règle du PO du 18/12).
 * - `carte` : sur une ligne, en haut d'une carte (taille fixée par la carte, jamais par la page) ;
 * - `petit` : sur une ligne, dans l'en-tête de l'écran ;
 * - `grand` : sur deux lignes, pour un écran (fin des nominations) ;
 * - `dos` : sur deux lignes, centré, au dos d'une carte.
 * Les lecteurs d'écran entendent « The Jungles 2026, 2e édition » (un libellé : aucun texte « 2e édition » dans la page, même caché).
 */
export function NomJungles({ nom, annee, numero, forme, data }: { nom: string; annee: number; numero: number; forme: FormeNom; data?: boolean }) {
  const mots = nom.trim().split(/\s+/);
  const dernier = mots.pop() ?? "";
  const tampon = numero >= 2 ? (ROMAINS[numero] ?? String(numero)) : "";
  const ligne = forme === "carte" || forme === "petit";
  return (
    <span
      className={`kc-jungles kc-j-${forme}${ligne ? " kc-j-ligne" : ""}`}
      data-edition={data ? "" : undefined}
      role="img"
      aria-label={`${nom} ${annee}${numero >= 1 ? `, ${numero === 1 ? "1re" : `${numero}e`} édition` : ""}`}
    >
      <span className="kc-j-nom" aria-hidden="true">
        {mots.length ? mots.join(" ") : ""}
        {mots.length ? ligne ? " " : <br /> : ""}
        <span className="kc-j-fin">
          {dernier}
          {tampon && (
            <span className="kc-j-tampon" aria-hidden="true">
              <span>{tampon}</span>
            </span>
          )}
        </span>
      </span>
      <span className="kc-j-annee" aria-hidden="true">
        {annee}
      </span>
    </span>
  );
}
