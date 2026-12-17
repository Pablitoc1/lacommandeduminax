/** Cérémonie : une diapo par catégorie, le podium sous trois cloches, découvert du troisième au premier. */
import { describe, expect, it } from "vitest";
import type { CandidatDTO, PalmaresDTO } from "@/lib/types";
import { construireDiapos, etapesDe, type Etape } from "@/components/ceremonie/diapos";

const candidat = (titre: string) => ({ genre: "oeuvre", cle: titre, oeuvre: { titre, sousTitre: null, affiche: null, type: "album" } }) as unknown as CandidatDTO;
const categorie = (titre: string, rangs: [string, number][]) => ({
  question: { theme: "Musique", titre },
  nbReponses: 4,
  classement: rangs.map(([t, rang]) => ({ candidat: candidat(t), points: 10 - rang, premiers: 0, rang })),
});
const palmares = (resultats: unknown[]) =>
  ({ edition: { id: "e", nom: "The Jungles", annee: 2026 }, resultats, predictionsPrecedentes: null }) as unknown as PalmaresDTO;

const lire = (e: Etape) => (e.vue === "podium" ? `podium ${e.ouvertes.join("+") || "fermé"}${e.decompte ? " 3-2-1" : ""}` : e.vue);
const etapes = (rangs: [string, number][]) => {
  const d = construireDiapos(palmares([categorie("Album de l'année", rangs)])).find((x) => x.type === "categorie")!;
  return etapesDe(d).map(lire);
};

describe("diapos de la cérémonie", () => {
  it("une catégorie tient sur une seule diapo", () => {
    const diapos = construireDiapos(palmares([categorie("A", [["X", 1], ["Y", 2], ["Z", 3]])]));
    expect(diapos.map((d) => d.type)).toEqual(["couverture", "theme", "categorie", "fin"]);
  });

  it("les nommés, puis chaque place, le gagnant après le compte à rebours", () => {
    expect(etapes([["A", 1], ["B", 2], ["C", 3], ["D", 4]])).toEqual([
      "nommes", "podium fermé", "podium 3", "podium 3+2", "podium 3+2+1 3-2-1",
    ]);
  });

  it("saute une place vide à cause d'un ex æquo", () => {
    expect(etapes([["A", 1], ["B", 1], ["C", 3]])).toEqual(["nommes", "podium fermé", "podium 3", "podium 3+1 3-2-1"]);
  });

  it("montre les nommés par ordre alphabétique, sans trahir le gagnant", () => {
    const d = construireDiapos(palmares([categorie("A", [["Zed", 1], ["Abel", 2]])])).find((x) => x.type === "categorie");
    expect(d?.type === "categorie" && d.nommes.map((c) => c.cle)).toEqual(["Abel", "Zed"]);
  });

  it("des mots anonymes forment un nuage", () => {
    const r = {
      question: { theme: "Vie", titre: "En un mot" },
      nbReponses: 3,
      reponses: ["Chaos", "chaos", "Paix"].map((texte) => ({ membre: null, valeur: { type: "mot", texte } })),
    };
    const d = construireDiapos(palmares([r])).find((x) => x.type === "nuage");
    expect(d?.type === "nuage" && d.mots).toEqual([{ texte: "Chaos", nb: 2 }, { texte: "Paix", nb: 1 }]);
  });

});
