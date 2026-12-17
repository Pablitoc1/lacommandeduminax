/**
 * Calcul des nommés d'une catégorie à partir des propositions.
 * Règle validée par le PO le 16/12 (`docs/decisions/validees/2026-12-16-details-des-phases.md`) :
 * les 8 candidats les plus proposés ; les ex æquo à la dernière place sont tous gardés ;
 * moins de propositions que de places : tout est nommé.
 */

/** Nombre de nommés par catégorie (le PO, 16/12 : 8 au lieu de 5). */
export const NB_NOMMES = 8;

export type CompteProposition = { cle: string; nb: number };

/** Compte les propositions : une personne ne compte qu'une fois par candidat. */
export function compterPropositions(propositionsParPersonne: readonly (readonly string[])[]): CompteProposition[] {
  const nb = new Map<string, number>();
  for (const liste of propositionsParPersonne) {
    for (const cle of new Set(liste)) nb.set(cle, (nb.get(cle) ?? 0) + 1);
  }
  return [...nb.entries()]
    .map(([cle, n]) => ({ cle, nb: n }))
    .sort((a, b) => b.nb - a.nb || a.cle.localeCompare(b.cle));
}

export function calculerNommes(
  propositionsParPersonne: readonly (readonly string[])[],
  nbNommes = NB_NOMMES,
): CompteProposition[] {
  const tries = compterPropositions(propositionsParPersonne);
  if (tries.length <= nbNommes) return tries;
  const seuil = tries[nbNommes - 1].nb;
  return tries.filter((t, i) => i < nbNommes || t.nb === seuil);
}
