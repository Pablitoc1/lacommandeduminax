/** Figurines : surnoms affichés, prénoms lus hors du dépôt (variable BANDE_PRENOMS) seulement pour reconnaître un pseudo. */
import { describe, expect, it } from "vitest";
import { avecSurnoms, figurineActuelle, figurineDuNom, lirePrenoms, nomsFigurines, surnomDansPhrase, surnomDe } from "@/lib/bande";

// Prénoms inventés pour le test.
const p = lirePrenoms("nain=Bastien; gobelin=Élio ; randonneur=Octave/Tavo ; inconnu=Personne; ours=");

describe("prénoms de la bande", () => {
  it("lit la variable, ignore les rôles inconnus et les vides", () => {
    expect(p).toEqual({ nain: ["Bastien"], gobelin: ["Élio"], randonneur: ["Octave", "Tavo"] });
    expect(lirePrenoms(undefined)).toEqual({});
  });

  it("affiche le surnom, jamais le prénom, sinon le nom du rôle", () => {
    expect(surnomDe("gobelin")).toBe("Le Roi gobelin");
    expect(surnomDe("pirate")).toBe("Pirate");
    expect(nomsFigurines().parrain).toBe("Le Parrain");
    expect(Object.values(nomsFigurines())).not.toContain("Élio");
  });

  it("place le surnom dans une phrase", () => {
    expect(surnomDansPhrase("nain")).toBe("le Nain");
    expect(surnomDansPhrase("nain", { debut: true })).toBe("Le Nain");
    expect(surnomDansPhrase("nain", { de: "de " })).toBe("du Nain");
    expect(surnomDansPhrase("ours", { de: "de " })).toBe("de l'Ours");
    expect(surnomDansPhrase("ours", { de: "De " })).toBe("De l'Ours");
    expect(surnomDansPhrase("pirate", { de: "de " })).toBe("de Pirate");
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

  it("remplace les rôles dans les textes de l'archive par les surnoms", () => {
    expect(avecSurnoms("Le mariage de {gobelin}")).toBe("Le mariage du Roi gobelin");
    expect(avecSurnoms("Le mariage de {ours}")).toBe("Le mariage de l'Ours");
    expect(avecSurnoms("{nain} a raison")).toBe("Le Nain a raison");
    expect(avecSurnoms("Rien {inconnu}")).toBe("Rien {inconnu}");
  });
});

describe("figurines entières en 3D", () => {
  it("chaque figurine qu'on peut prendre a son modèle entier (vitrine du profil, accueil)", async () => {
    const fs = await import("node:fs");
    const { FIGURINE_BASE, FIGURINES } = await import("@/lib/figurines");
    for (const id of [FIGURINE_BASE, ...FIGURINES]) expect(fs.existsSync(`public/bande/corps/${id}.corps`), id).toBe(true);
  });
});
