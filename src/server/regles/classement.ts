/**
 * Classement d'une catégorie à partir des votes (podium de `maxVote` places).
 * Points : maxVote pour une 1re place, puis un de moins à chaque place (3, 2, 1).
 * Départage : nombre de 1res places, puis ex æquo (même rang, le rang suivant est sauté).
 */
export type LigneClassement = { cle: string; points: number; premiers: number; rang: number };

export function calculerClassement(
  nommes: readonly string[],
  votes: readonly (readonly string[])[],
  maxVote: number,
): LigneClassement[] {
  const points = new Map<string, { points: number; premiers: number }>(
    nommes.map((cle) => [cle, { points: 0, premiers: 0 }]),
  );
  for (const vote of votes) {
    const vus = new Set<string>();
    vote.slice(0, maxVote).forEach((cle, position) => {
      const ligne = points.get(cle);
      if (!ligne || vus.has(cle)) return; // candidat non nommé ou en double : ignoré
      vus.add(cle);
      ligne.points += maxVote - position;
      if (position === 0) ligne.premiers += 1;
    });
  }
  const tries = [...points.entries()]
    .map(([cle, p]) => ({ cle, ...p }))
    .sort((a, b) => b.points - a.points || b.premiers - a.premiers || a.cle.localeCompare(b.cle));

  const lignes: LigneClassement[] = [];
  tries.forEach((t, i) => {
    const precedent = lignes[i - 1];
    const exAequo = precedent && precedent.points === t.points && precedent.premiers === t.premiers;
    lignes.push({ ...t, rang: exAequo ? precedent.rang : i + 1 });
  });
  return lignes;
}
