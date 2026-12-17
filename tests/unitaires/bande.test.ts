/** Prénoms de la bande lus hors du dépôt (variable BANDE_PRENOMS) : lecture, reconnaissance d'un pseudo, textes de l'archive. */
import { describe, expect, it } from "vitest";
import { avecPrenoms, figurineActuelle, figurineDuNom, lirePrenoms, nomsFigurines, prenomDe } from "@/lib/bande";

// Prénoms inventés pour le test.
const p = lirePrenoms("nain=Bastien; gobelin=Élio ; randonneur=Octave/Tavo ; inconnu=Personne; ours=");

describe("prénoms de la bande", () => {
  it("lit la variable, ignore les rôles inconnus et les vides", () => {
    expect(p).toEqual({ nain: ["Bastien"], gobelin: ["Élio"], randonneur: ["Octave", "Tavo"] });
    expect(lirePrenoms(undefined)).toEqual({});
  });

  it("affiche le prénom, sinon le nom du rôle", () => {
    expect(prenomDe(p, "gobelin")).toBe("Élio");
    expect(prenomDe(p, "ours")).toBe("Ours");
    expect(nomsFigurines({}).parrain).toBe("Parrain");
  });

  it("reconnaît un pseudo par son prénom, un surnom ou le rôle", () => {
    expect(figurineDuNom(p, "elio")).toBe("gobelin");
    expect(figurineDuNom(p, "Tavo B.")).toBe("randonneur");
    expect(figurineDuNom(p, "Gorille")).toBe("gorille");
    expect(figurineDuNom(p, "Zoé")).toBeNull();
    expect(figurineDuNom({}, "Bastien")).toBeNull();
  });

  it("garde les figurines enregistrées avant le renommage (prénom en minuscules)", () => {
    expect(figurineActuelle(p, "bastien")).toBe("nain");
    expect(figurineActuelle(p, "chat")).toBe("chat");
    expect(figurineActuelle(p, "zoe")).toBeNull();
    expect(figurineActuelle(p, null)).toBeNull();
  });

  it("remplace les rôles dans les textes de l'archive, avec l'élision", () => {
    expect(avecPrenoms(p, "Le mariage de {gobelin}")).toBe("Le mariage d'Élio");
    expect(avecPrenoms(p, "Le mariage de {nain}")).toBe("Le mariage de Bastien");
    expect(avecPrenoms({}, "Le mariage de {gobelin}")).toBe("Le mariage de Gobelin");
    expect(avecPrenoms(p, "Rien {inconnu}")).toBe("Rien {inconnu}");
  });
});
