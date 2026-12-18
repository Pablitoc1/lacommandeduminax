import type { Ambiance } from "./musique";

/**
 * L'ambiance de chaque page : les jeux ont la leur, les Jungles la leur, le reste du site le comptoir.
 * La cérémonie et les récaps ont leurs propres sons (sonnette, extraits) : pas de musique par-dessus.
 */
export function ambiancePour(chemin: string): Ambiance | null {
  if (/^\/(ceremonie|recap)(\/|$)/.test(chemin)) return null;
  if (/^\/(jouer|jeux|tierlist|contrat)(\/|$)/.test(chemin)) return "jeu";
  if (/^\/(jungles|historique)(\/|$)/.test(chemin)) return "jungles";
  return "comptoir";
}
