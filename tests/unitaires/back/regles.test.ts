import { describe, expect, it } from "vitest";
import { calculerClassement } from "@/server/regles/classement";
import { calculerNommes, compterPropositions, NB_NOMMES } from "@/server/regles/nommes";
import { peutPasserA, peutRevenirA, phaseAtteinte, phaseSuivante } from "@/server/regles/phases";

describe("phases", () => {
  it("avance d'une étape à la fois, jamais en arrière", () => {
    expect(phaseSuivante("propositions")).toBe("nominations");
    expect(phaseSuivante("publiee")).toBeNull();
    expect(peutPasserA("propositions", "nominations")).toBe(true);
    expect(peutPasserA("propositions", "vote")).toBe(false);
    expect(peutPasserA("vote", "propositions")).toBe(false);
    expect(phaseAtteinte("vote", "nominations")).toBe(true);
    expect(phaseAtteinte("propositions", "nominations")).toBe(false);
  });

  it("un seul retour : rouvrir les propositions pendant les nominations, avant tout vote", () => {
    expect(peutRevenirA("nominations", "propositions")).toBe(true);
    expect(peutRevenirA("vote", "nominations")).toBe(false);
    expect(peutRevenirA("vote", "propositions")).toBe(false);
    expect(peutRevenirA("ceremonie", "vote")).toBe(false);
    expect(peutRevenirA("propositions", "preparation")).toBe(false);
  });
});

describe("nommés", () => {
  it("compte une personne une seule fois par candidat", () => {
    expect(compterPropositions([["a", "a", "b"], ["a"]])).toEqual([
      { cle: "a", nb: 2 },
      { cle: "b", nb: 1 },
    ]);
  });

  it("nomme 8 candidats par défaut (décision du 16/12)", () => {
    expect(NB_NOMMES).toBe(8);
    const props = Array.from({ length: 10 }, (_, i) => Array.from({ length: i + 1 }, (_, j) => `c${j}`));
    // c0 proposé 10 fois, c1 9 fois… c9 une fois : les 8 premiers sont nommés
    expect(calculerNommes(props).map((n) => n.cle)).toEqual(["c0", "c1", "c2", "c3", "c4", "c5", "c6", "c7"]);
  });

  it("garde les plus proposés", () => {
    const props = [["a", "b", "c"], ["a", "b", "d"], ["a", "e", "f"], ["b", "c", "g"]];
    expect(calculerNommes(props, 3).map((n) => n.cle)).toEqual(["a", "b", "c"]);
  });

  it("garde tous les ex æquo à la dernière place", () => {
    const props = [["a", "b"], ["a", "c"], ["d"]];
    // a = 2, puis b, c, d à 1 : pour 2 places, les trois ex æquo sont nommés
    expect(calculerNommes(props, 2).map((n) => n.cle)).toEqual(["a", "b", "c", "d"]);
  });

  it("nomme tout s'il y a moins de propositions que de places", () => {
    expect(calculerNommes([["a"], ["b"]], 5)).toHaveLength(2);
  });
});

describe("classement", () => {
  it("donne 3, 2 et 1 points et départage par les 1res places", () => {
    const lignes = calculerClassement(["a", "b", "c"], [["a", "b", "c"], ["b", "a"], ["c", "b", "a"]], 3);
    // a : 3+2+1 = 6 (1 premier) ; b : 2+3+2 = 7 ; c : 1+0+3 = 4
    expect(lignes.map((l) => [l.cle, l.points, l.rang])).toEqual([
      ["b", 7, 1],
      ["a", 6, 2],
      ["c", 4, 3],
    ]);
  });

  it("met des ex æquo au même rang et saute le suivant", () => {
    const lignes = calculerClassement(["a", "b", "c"], [["a", "b"], ["b", "a"], ["c"]], 3);
    // a = 5 (1 premier), b = 5 (1 premier), c = 3
    expect(lignes.map((l) => l.rang)).toEqual([1, 1, 3]);
  });

  it("ignore les candidats non nommés et les doublons", () => {
    const lignes = calculerClassement(["a"], [["x", "a", "a"]], 3);
    expect(lignes).toEqual([{ cle: "a", points: 2, premiers: 0, rang: 1 }]);
  });
});
