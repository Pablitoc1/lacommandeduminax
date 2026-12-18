/**
 * Ce que dit le nain, l'animateur du jeu (docs/design/nain-5-questions/README.md). Court, il chambre, jamais méchant.
 * {adv} : le nom affiché de l'adversaire. Le choix d'une réplique dépend d'une clé (le code et la question) :
 * les deux joueurs n'ont pas forcément la même, et elle ne change pas d'un rendu à l'autre.
 */
export const LIGNES = {
  accueil: ["Cinq questions, quelques secondes chacune. Choisis ta victime, je m'occupe de la chambrer."],
  choisi: ["{adv} ? Bon choix. Enfin, pour toi.", "{adv}. Je sens que ça va être drôle."],
  seul: ["Personne d'autre en ligne. Ouvre un salon et envoie le lien."],
  salon: ["Salon ouvert. Invite quelqu'un, je garde la place au chaud."],
  invite: ["Invitation envoyée. {adv} a intérêt à se montrer.", "J'ai prévenu {adv}. Le trac commence."],
  arrive: ["{adv} est là. Ça va chauffer.", "{adv} relève le défi. Révisions faites, paraît-il."],
  pret: ["Prêts ? Trois, deux, un."],
  question: ["Première question. On s'échauffe.", "Deuxième. Restez concentrés.", "Troisième. Ça se corse.", "Quatrième. Plus le droit de traîner.", "Dernière question."],
  double: ["Dernière. Elle compte double."],
  attend: ["Verrouillé. On attend {adv}.", "C'est noté. {adv}, on t'attend."],
  advPremier: ["{adv} a déjà répondu. Tic, tac.", "{adv} a tapé. Et toi ?"],
  trop: ["Trop tard. Le temps, c'est des points."],
  deuxToiVite: ["Deux bonnes réponses. Mais toi, plus vite.", "Juste tous les deux. Toi, avec du panache."],
  deuxAdvVite: ["Juste, mais {adv} a dégainé avant toi.", "Bien. {adv} était plus rapide, par contre."],
  toiSeul: ["{adv}, sérieusement ?", "Bien vu. {adv}, on en reparle.", "Un point pour toi, la honte pour {adv}."],
  advSeul: ["Non. Même {adv} savait.", "Raté. Je n'ai rien vu, promis.", "Faux. Ça arrive. Souvent, chez toi."],
  aucun: ["Personne ? Magnifique.", "Zéro sur deux. Je retourne à ma cloche."],
  gagne: ["Victoire. {adv}, la revanche est offerte. Pas la dignité.", "Bravo. {adv} va devoir réviser. Beaucoup."],
  perd: ["{adv} gagne. Toi, je ne dirai rien. Enfin, presque rien.", "Perdu. Cinq questions, et tu as trouvé le moyen."],
  egal: ["Égalité parfaite. Aussi forts l'un que l'autre. Ou aussi nuls."],
  abandon: ["{adv} a filé. Victoire par abandon, ça compte quand même."],
} as const;

export type CleLigne = keyof typeof LIGNES;

function hachage(t: string) {
  let h = 0;
  for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0;
  return Math.abs(h);
}

/** Une réplique, toujours la même pour une même clé. */
export function ligne(quoi: CleLigne, cle: string, adv = "", rang?: number): string {
  const liste: readonly string[] = LIGNES[quoi];
  const t = rang !== undefined ? liste[Math.min(rang, liste.length - 1)] : liste[hachage(cle) % liste.length];
  return t.replace(/\{adv\}/g, adv).replace(/^./, (c) => c.toUpperCase());
}
