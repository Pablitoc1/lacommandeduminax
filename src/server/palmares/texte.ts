/**
 * Le texte de l'image ne garde que les caractères de la police embarquée (latin, accents, ponctuation courante).
 * Sinon, le moteur d'image irait chercher une police ou un emoji chez Google ou jsDelivr : interdit (principe d'indépendance).
 */
const AUTORISES = /[ -~ -ſ–—‘’“”…]/u;

export function texteSur(brut: string, max = 60): string {
  const propre = [...brut.normalize("NFC")]
    .map((c) => (AUTORISES.test(c) ? c : c === "\n" || c === "\t" ? " " : ""))
    .join("")
    .replace(/\s+/g, " ")
    .trim();
  return [...propre].length > max ? `${[...propre].slice(0, max - 1).join("").trimEnd()}…` : propre;
}
