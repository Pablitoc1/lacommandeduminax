/** Calcul du récap « Mon année » (fonction pure) : réponses, puis après la cérémonie la bande, le palmarès, le jumeau. */
import { describe, expect, it } from "vitest";
import type { CandidatDTO, EditionResumeDTO, PalmaresDTO, QuestionDTO } from "@/lib/types";
import { calculerRecap, TITRE_PAR_DEFAUT, type EntreesRecap } from "@/server/regles/recap";

const edition: EditionResumeDTO = { id: "e", nom: "The Jungles", numero: 2, annee: 2026, origine: "site", phase: "propositions", calendrier: { dates: {}, lienCeremonie: null } };
const question = (code: string, theme: string, type: QuestionDTO["type"]): QuestionDTO => ({
  id: `q-${code}`, code, theme, titre: code, aide: null, type, source: null, etape: "propositions", maxChoix: 3, maxVote: 3, options: null, secrete: type !== "note", lAnDernier: null,
});
const oeuvre = (cle: string): CandidatDTO => ({ genre: "oeuvre", cle, oeuvre: { cle, type: "film", titre: cle, sousTitre: null, annee: null, affiche: null, aUnExtrait: false, url: null } });
const QUESTIONS = [question("note", "Ton année", "note"), question("mot", "Ton année", "mot"), question("m-artiste", "Musique", "categorie"), question("f-top", "Cinéma", "categorie"), question("f-revu", "Cinéma", "oeuvre")];
const ligne = (cle: string, rang: number) => ({ candidat: oeuvre(cle), points: 0, premiers: 0, rang });
/** Le palmarès publié : il fait passer le récap « après la cérémonie ». */
const PALMARES: PalmaresDTO = {
  edition: { ...edition, phase: "publiee" },
  resultats: [
    { question: QUESTIONS[2], nbReponses: 6, classement: [ligne("a9", 1), ligne("a1", 2)] },
    { question: QUESTIONS[3], nbReponses: 6, classement: [ligne("f1", 1), ligne("f2", 2)] },
  ],
  predictionsPrecedentes: null,
};
const base = (plus: Partial<EntreesRecap> = {}): EntreesRecap => ({
  edition,
  membre: { compteId: "moi", nomAffiche: "Ana", figurine: "base" },
  questions: QUESTIONS,
  mesPropositions: { "q-m-artiste": [oeuvre("a1"), oeuvre("a2")], "q-f-top": [oeuvre("f1"), oeuvre("f2"), oeuvre("f3")] },
  mesReponses: { "q-note": { type: "note", note: 8 }, "q-mot": { type: "mot", texte: "Intense" }, "q-f-revu": { type: "oeuvre", candidats: [oeuvre("f9")] } },
  autresPropositions: new Map([
    ["q-m-artiste", new Map([["a1", 4]])],
    ["q-f-top", new Map([["f1", 1], ["f2", 2]])],
  ]),
  participants: 5,
  notes: [8, 6, 7],
  nommes: null,
  gagnants: null,
  ...plus,
});

describe("calculerRecap", () => {
  it("rassemble mes réponses dans l'ordre des questions, sans les questions vides", () => {
    const r = calculerRecap(base());
    expect(r.reponses.map((x) => x.question.code)).toEqual(["note", "mot", "m-artiste", "f-top", "f-revu"]);
    expect(r.compte).toEqual({ reponses: 5, questions: 5, choix: 1 + 1 + 2 + 3 + 1 });
  });

  it("avant la cérémonie : seulement mes choix, rien sur la bande", () => {
    const r = calculerRecap(base());
    expect(r.apres).toBe(false);
    expect(r.noteBande).toBeNull();
    expect(r.bande).toEqual({ enCommun: null, plusPartage: null, rienQuaMoi: null, participants: 5 });
    expect(r.jumeau).toBeNull();
    expect(r.reponses.some((x) => x.autres || x.palmares || x.totaux)).toBe(false);
  });

  it("après la cérémonie : compare à la bande avec des nombres, et dit où mes choix ont fini", () => {
    const r = calculerRecap(base({ palmares: PALMARES }));
    expect(r.apres).toBe(true);
    expect(r.bande.enCommun).toBe(60); // a1, f1, f2 sur 5
    expect(r.bande.plusPartage).toEqual({ candidat: oeuvre("a1"), question: "m-artiste", autres: 4 });
    expect(r.bande.rienQuaMoi?.candidat.cle).toBe("a2");
    expect(r.profil).toEqual({ titre: "Le cinéphile", theme: "Cinéma", defricheur: 40 });
    expect(r.noteBande).toBe(7);
    const artiste = r.reponses.find((x) => x.question.code === "m-artiste")!;
    expect(artiste.autres).toEqual([4, 0]);
    expect(artiste.palmares).toEqual({ rang: 2, gagnant: oeuvre("a9") });
    expect(r.reponses.find((x) => x.question.code === "f-top")!.palmares?.rang).toBe(1);
  });

  it("après la cérémonie : nomme le jumeau de goûts (au moins 2 propositions en commun)", () => {
    const membres = [
      { compteId: "ben", nomAffiche: "Ben", figurine: "base" },
      { compteId: "cam", nomAffiche: "Cam", figurine: "base" },
    ];
    const parCompte = new Map([
      ["ben", new Map([["q-m-artiste", new Set(["a1"])], ["q-f-top", new Set(["f1", "f2"])]])],
      ["cam", new Map([["q-f-top", new Set(["f2"])]])],
    ]);
    expect(calculerRecap(base({ palmares: PALMARES, parCompte }), membres).jumeau).toEqual({ membre: membres[0], communs: 3 });
    expect(calculerRecap(base({ parCompte }), membres).jumeau).toBeNull();
    const seul = new Map([["cam", new Map([["q-f-top", new Set(["f2"])]])]]);
    expect(calculerRecap(base({ palmares: PALMARES, parCompte: seul }), membres).jumeau).toBeNull();
  });

  it("ne compare pas avant 3 propositions, ni sans autres participants ; pas de moyenne sous 3 notes", () => {
    const r = calculerRecap(base({ mesPropositions: { "q-m-artiste": [oeuvre("a1")] }, participants: 0, notes: [8, 6], mesReponses: {}, palmares: PALMARES }));
    expect(r.bande.enCommun).toBeNull();
    expect(r.bande.rienQuaMoi).toBeNull();
    expect(r.noteBande).toBeNull();
    expect(r.profil).toEqual({ titre: "L'oreille d'or", theme: "Musique", defricheur: 50 });
  });

  it("un thème à égalité donne le titre par défaut", () => {
    const r = calculerRecap(base({ mesPropositions: { "q-m-artiste": [oeuvre("a1")], "q-f-top": [oeuvre("f1")] }, mesReponses: {} }));
    expect(r.profil.titre).toBe(TITRE_PAR_DEFAUT);
  });

  it("s'enrichit des nommés puis des gagnants (une catégorie compte une fois)", () => {
    const r = calculerRecap(
      base({
        nommes: new Map([["q-m-artiste", new Set(["a1", "a2"])], ["q-f-top", new Set(["f2"])]]),
        gagnants: new Map([["q-m-artiste", new Set(["a1", "a2"])], ["q-f-top", new Set(["zz"])]]),
      }),
    );
    expect(r.nommes).toEqual({ miens: 3, propositions: 5 });
    expect(r.gagnants).toEqual({ vus: 1, categories: 2 });
  });
});
