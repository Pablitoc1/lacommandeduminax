/**
 * Calcul du récap personnel « Mon année » (demande du PO du 17/12) à partir des réponses d'un compte
 * et de chiffres sur la bande. Fonction pure : le vrai serveur et la simulation l'utilisent tous les deux.
 * Avant la cérémonie, seulement mes choix ; après (palmarès publié), la bande et les gagnants s'ajoutent.
 * On ne dit jamais qui a proposé quoi, sauf le jumeau de goûts (le plus de propositions en commun).
 */
import type { CandidatDTO, EditionResumeDTO, Id, MembreDTO, PalmaresDTO, QuestionDTO, RecapChoixDTO, RecapDTO, RecapReponseDTO, Valeur } from "@/lib/types";

export type EntreesRecap = {
  edition: EditionResumeDTO;
  membre: MembreDTO;
  questions: QuestionDTO[];
  mesPropositions: Record<Id, CandidatDTO[]>;
  mesReponses: Record<Id, Valeur>;
  /** Par catégorie : pour chaque candidat, combien d'AUTRES comptes l'ont proposé. */
  autresPropositions: Map<Id, Map<string, number>>;
  /** Autres comptes qui ont proposé au moins une chose. */
  participants: number;
  /** Toutes les notes de l'année (moi compris). */
  notes: number[];
  /** Après les nominations : les nommés de chaque catégorie. */
  nommes: Map<Id, Set<string>> | null;
  /** Une fois publié : les gagnants (rang 1) de chaque catégorie. */
  gagnants: Map<Id, Set<string>> | null;
  /** Une fois publié : le palmarès complet (rangs des nommés, totaux des choix). null avant. */
  palmares?: PalmaresDTO | null;
  /** Les propositions des AUTRES comptes, par compte puis par catégorie (pour le jumeau de goûts). */
  parCompte?: Map<Id, Map<Id, Set<string>>>;
  /** Les sons les plus proposés de l'édition. */
  sonsBande?: CandidatDTO[];
};

/** Le titre du profil selon le thème le plus rempli. Les thèmes absents d'ici ne comptent pas. */
export const TITRES_PROFIL: Record<string, string> = {
  Musique: "L'oreille d'or",
  Séries: "Le binge-watcheur",
  "Anime & manga": "L'otaku",
  Cinéma: "Le cinéphile",
  "Jeux vidéo": "Manette en main",
  "Culture & internet": "Le roi d'internet",
};
export const TITRE_PAR_DEFAUT = "Le touche-à-tout";

const MIN_NOTES = 3;
const MIN_PROPOSITIONS = 3;
const MIN_JUMEAU = 2;

function candidatsDeValeur(v: Valeur, participants: MembreDTO[]): CandidatDTO[] {
  if (v.type === "oeuvre") return v.candidats;
  if (v.type === "membre") {
    const m = participants.find((p) => p.compteId === v.compteId);
    return m ? [{ genre: "membre", cle: `membre:${m.compteId}`, membre: m }] : [];
  }
  return [];
}

export function calculerRecap(e: EntreesRecap, participants: MembreDTO[] = []): RecapDTO {
  const apres = Boolean(e.palmares);
  const resultats = new Map((e.palmares?.resultats ?? []).map((x) => [x.question.id, x]));
  const reponses: RecapReponseDTO[] = [];
  for (const q of e.questions) {
    const question = { id: q.id, code: q.code, theme: q.theme, titre: q.titre, type: q.type, source: q.source };
    const res = resultats.get(q.id);
    if (q.type === "categorie") {
      const liste = e.mesPropositions[q.id] ?? [];
      if (!liste.length) continue;
      const rep: RecapReponseDTO = { question, candidats: liste, valeur: null };
      if (apres) {
        rep.autres = liste.map((c) => e.autresPropositions.get(q.id)?.get(c.cle) ?? 0);
        const classement = res?.classement ?? [];
        rep.palmares = {
          rang: classement.find((l) => l.candidat.cle === liste[0].cle)?.rang ?? null,
          gagnant: classement.find((l) => l.rang === 1)?.candidat ?? null,
        };
      }
      reponses.push(rep);
    } else {
      const v = e.mesReponses[q.id];
      if (!v) continue;
      const rep: RecapReponseDTO = { question, candidats: candidatsDeValeur(v, participants), valeur: v };
      if (apres && (q.type === "choix" || q.type === "choix_multiple") && res?.totaux?.length) {
        rep.totaux = res.totaux.map((t) => ({ option: t.libelle, nb: t.nb })).sort((a, b) => b.nb - a.nb);
      }
      reponses.push(rep);
    }
  }

  // Toi et la bande : seulement les propositions des catégories (les seules que tout le monde voit, sans les noms).
  const mesChoix: (RecapChoixDTO & { questionId: Id })[] = e.questions
    .filter((q) => q.type === "categorie")
    .flatMap((q) =>
      (e.mesPropositions[q.id] ?? []).map((candidat) => ({ candidat, question: q.titre, questionId: q.id, autres: e.autresPropositions.get(q.id)?.get(candidat.cle) ?? 0 })),
    );
  const sansId = (c: RecapChoixDTO & { questionId: Id }): RecapChoixDTO => ({ candidat: c.candidat, question: c.question, autres: c.autres });
  const partages = mesChoix.filter((c) => c.autres > 0);
  const enCommun = mesChoix.length >= MIN_PROPOSITIONS && e.participants > 0 ? Math.round((partages.length / mesChoix.length) * 100) : null;
  const plusPartage = partages.reduce<(typeof partages)[number] | null>((m, c) => (!m || c.autres > m.autres ? c : m), null);
  const seul = e.participants > 0 ? mesChoix.find((c) => c.autres === 0) : undefined;

  // Le profil : le thème où j'ai choisi le plus de choses.
  const parTheme = new Map<string, number>();
  for (const r of reponses) if (TITRES_PROFIL[r.question.theme]) parTheme.set(r.question.theme, (parTheme.get(r.question.theme) ?? 0) + Math.max(1, r.candidats.length));
  const tries = [...parTheme.entries()].sort((a, b) => b[1] - a[1]);
  const theme = tries.length && (tries.length === 1 || tries[0][1] > tries[1][1]) ? tries[0][0] : null;

  const compter = (ensembles: Map<Id, Set<string>>) => mesChoix.filter((c) => ensembles.get(c.questionId)?.has(c.candidat.cle)).length;
  const categoriesGagnees = e.gagnants ? [...e.gagnants.values()].filter((s) => s.size > 0).length : 0;

  // Le jumeau de goûts : l'autre membre avec le plus de propositions en commun (catégories seulement).
  let jumeau: RecapDTO["jumeau"] = null;
  if (apres && e.parCompte) {
    for (const [compteId, parQ] of e.parCompte) {
      const communs = mesChoix.filter((c) => parQ.get(c.questionId)?.has(c.candidat.cle)).length;
      const membre = participants.find((m) => m.compteId === compteId);
      if (membre && communs >= MIN_JUMEAU && (!jumeau || communs > jumeau.communs)) jumeau = { membre, communs };
    }
  }

  return {
    edition: e.edition,
    membre: e.membre,
    reponses,
    compte: {
      reponses: reponses.length,
      questions: e.questions.length,
      choix: reponses.reduce((n, r) => n + (r.candidats.length || 1), 0),
    },
    noteBande: apres && e.notes.length >= MIN_NOTES ? Math.round((e.notes.reduce((a, b) => a + b, 0) / e.notes.length) * 10) / 10 : null,
    bande: apres
      ? { enCommun, plusPartage: plusPartage && sansId(plusPartage), rienQuaMoi: seul ? sansId(seul) : null, participants: e.participants }
      : { enCommun: null, plusPartage: null, rienQuaMoi: null, participants: e.participants },
    profil: { titre: theme ? TITRES_PROFIL[theme] : TITRE_PAR_DEFAUT, theme, defricheur: !apres || enCommun === null ? 50 : 100 - enCommun },
    nommes: e.nommes ? { miens: compter(e.nommes), propositions: mesChoix.length } : null,
    apres,
    sonsBande: e.sonsBande ?? [],
    jumeau,
    gagnants: e.gagnants ? { vus: new Set(mesChoix.filter((c) => e.gagnants!.get(c.questionId)?.has(c.candidat.cle)).map((c) => c.questionId)).size, categories: categoriesGagnees } : null,
  };
}
