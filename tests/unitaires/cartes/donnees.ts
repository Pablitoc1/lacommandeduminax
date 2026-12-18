/**
 * Un récap et un palmarès inventés, assez complets pour faire tourner le vrai calcul des cartes
 * (`paquetPerso`, `paquetTous`). Aucun nom réel : les membres portent le rôle de leur figurine.
 * Les codes et thèmes des questions sont ceux de `db/editions/2026-the-jungles.json`.
 */
import type { CandidatDTO, EditionResumeDTO, MembreDTO, PalmaresDTO, QuestionDTO, RecapDTO, RecapReponseDTO, TypeOeuvre, TypeQuestion } from "@/lib/types";

export const MOI: MembreDTO = { compteId: "test-gorille", nomAffiche: "Gorille", figurine: "gorille" };
export const JUMEAU: MembreDTO = { compteId: "test-chat", nomAffiche: "Chat", figurine: "chat" };

/** Mes réponses secrètes : elles ne doivent jamais apparaître sans leur cadenas. */
export const MON_MOT = "Résilience";
export const MA_PREDICTION = "Le jeu repoussé encore";

const edition = (phase: EditionResumeDTO["phase"]): EditionResumeDTO => ({
  id: "test-2026",
  nom: "The Jungles",
  numero: 2,
  annee: 2026,
  origine: "site",
  phase,
  calendrier: { dates: {}, lienCeremonie: null },
});

const oeuvre = (titre: string, type: TypeOeuvre, sousTitre: string | null = null): CandidatDTO => {
  const cle = `libre:${titre.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  return { genre: "oeuvre", cle, oeuvre: { cle, type, titre, sousTitre, annee: null, affiche: null, aUnExtrait: false, url: null } };
};

let n = 0;
type Q = Pick<QuestionDTO, "code" | "theme" | "titre" | "type" | "source">;
const q = (code: string, theme: string, titre: string, type: TypeQuestion, source: QuestionDTO["source"] = null): Pick<QuestionDTO, "id"> & Q => ({
  id: `q-${code}-${++n}`,
  code,
  theme,
  titre,
  type,
  source,
});

const Q = {
  note: q("note", "Ton année", "Ta note de l'année", "note"),
  mot: q("mot", "Ton année", "Ton année en un mot", "mot"),
  take: q("take", "Ton année", "Pire take de 2025", "choix"),
  son: q("m-son", "Musique", "Son de l'année", "categorie", "son"),
  artiste: q("m-artiste", "Musique", "Artiste de l'année", "categorie", "artiste"),
  serie: q("s-top", "Séries", "Série de l'année", "categorie", "serie"),
  film: q("f-top", "Cinéma", "Film de l'année", "categorie", "film"),
  films: q("f-nombre", "Cinéma", "Films vus", "choix"),
  oeuvre: q("b-oeuvre", "Top 2026", "Œuvre de l'année", "categorie", "tout"),
  pFilm: q("p-film", "2027", "Film le plus attendu", "oeuvre", "film"),
  pred: q("pred", "2027", "Ta prédiction", "mot"),
};

const SON = [oeuvre("Son du printemps", "son", "Un artiste"), oeuvre("Son de l'hiver", "son", "Une autre")];
const ARTISTE = oeuvre("Une artiste", "artiste");
const SERIE = [oeuvre("Une série", "serie", "Saison 2"), oeuvre("Une autre série", "serie")];
const FILM = oeuvre("Un film", "film");
const TOP = oeuvre("L'œuvre de l'année", "jeu");
const ATTENDU = oeuvre("Le film attendu", "film");

function reponses(apres: boolean): RecapReponseDTO[] {
  const cat = (question: RecapReponseDTO["question"], candidats: CandidatDTO[], rang: number | null): RecapReponseDTO => ({
    question,
    candidats,
    valeur: null,
    ...(apres ? { autres: candidats.map((_, i) => 3 - i), palmares: { rang, gagnant: candidats[0] } } : {}),
  });
  return [
    { question: Q.note, candidats: [], valeur: { type: "note", note: 6 } },
    { question: Q.mot, candidats: [], valeur: { type: "mot", texte: MON_MOT } },
    { question: Q.take, candidats: [], valeur: { type: "choix", option: "Le cinéma est mort" }, ...(apres ? { totaux: [{ option: "Le cinéma est mort", nb: 4 }] } : {}) },
    cat(Q.son, SON, 1),
    cat(Q.artiste, [ARTISTE], 3),
    cat(Q.serie, SERIE, null),
    cat(Q.film, [FILM], 2),
    { question: Q.films, candidats: [], valeur: { type: "choix", option: "Entre 20 et 50" } },
    cat(Q.oeuvre, [TOP], 1),
    { question: Q.pFilm, candidats: [ATTENDU], valeur: { type: "oeuvre", candidats: [ATTENDU] } },
    { question: Q.pred, candidats: [], valeur: { type: "mot", texte: MA_PREDICTION } },
  ];
}

/** Mon récap, avant ou après la cérémonie. */
export function recapTest(apres: boolean): RecapDTO {
  const r = reponses(apres);
  return {
    edition: edition(apres ? "publiee" : "nominations"),
    membre: MOI,
    reponses: r,
    compte: { reponses: r.length, questions: 40, choix: r.reduce((s, x) => s + Math.max(1, x.candidats.length), 0) },
    noteBande: apres ? 6.4 : null,
    bande: apres
      ? { enCommun: 80, plusPartage: { candidat: SON[0], question: Q.son.titre, autres: 3 }, rienQuaMoi: { candidat: SERIE[1], question: Q.serie.titre, autres: 0 }, participants: 7 }
      : { enCommun: null, plusPartage: null, rienQuaMoi: null, participants: 0 },
    profil: { titre: "Le mélomane", theme: "Musique", defricheur: 40 },
    nommes: { miens: 4, propositions: 7 },
    gagnants: apres ? { vus: 2, categories: 19 } : null,
    apres,
    sonsBande: SON,
    jumeau: apres ? { membre: JUMEAU, communs: 5 } : null,
  };
}

const question = (x: Pick<QuestionDTO, "id"> & Q, secrete = false): QuestionDTO => ({
  ...x,
  aide: null,
  etape: "propositions",
  maxChoix: x.type === "categorie" ? 3 : 1,
  maxVote: x.type === "categorie" ? 3 : 0,
  options: null,
  secrete: secrete || x.type === "categorie",
  lAnDernier: null,
});

/** Le palmarès publié de l'édition (tout le monde). Les mots secrets n'ont pas d'auteur. */
export function palmaresTest(): PalmaresDTO {
  const classement = (cs: CandidatDTO[]) => cs.map((candidat, i) => ({ candidat, points: 20 - i * 5, premiers: 3 - i, rang: i + 1 }));
  return {
    edition: edition("publiee"),
    predictionsPrecedentes: null,
    resultats: [
      { question: question(Q.note), nbReponses: 8, moyenne: 6.4 },
      { question: question(Q.mot, true), nbReponses: 3, reponses: ["Résilience", "Transition", "Chargé"].map((texte) => ({ membre: null, valeur: { type: "mot" as const, texte } })) },
      { question: question(Q.son), nbReponses: 8, classement: classement([...SON, oeuvre("Un troisième son", "son")]) },
      { question: question(Q.serie), nbReponses: 6, classement: classement(SERIE) },
      { question: question(Q.film), nbReponses: 6, classement: classement([FILM, oeuvre("Un autre film", "film")]) },
      { question: question(Q.oeuvre), nbReponses: 7, classement: classement([TOP]) },
      { question: question(Q.films), nbReponses: 5, totaux: [{ libelle: "Entre 20 et 50", nb: 3 }, { libelle: "Moins de 20", nb: 2 }] },
    ],
  };
}
