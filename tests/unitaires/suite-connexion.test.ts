import { describe, expect, test } from "vitest";
import { cheminSuite, lienAvecSuite } from "@/components/comptes/suite";

describe("retour à la page demandée après la connexion", () => {
  test("un chemin du site est gardé, avec sa recherche", () => {
    expect(cheminSuite("/historique/abc")).toBe("/historique/abc");
    expect(cheminSuite("/jungles?q=c-brainrot")).toBe("/jungles?q=c-brainrot");
    expect(cheminSuite("/ceremonie?edition=x&pas=3")).toBe("/ceremonie?edition=x&pas=3");
  });

  test("jamais un autre site", () => {
    for (const brut of ["//exemple.com", "/\\exemple.com", "/\t/exemple.com", "/\n/exemple.com", "https://exemple.com", "exemple.com", "javascript:alert(1)", " /x"]) {
      expect(cheminSuite(brut)).toBe("/");
    }
  });

  test("jamais une page de compte, ni une valeur absente ou trop longue", () => {
    expect(cheminSuite("/connexion")).toBe("/");
    expect(cheminSuite("/inscription?suite=/admin")).toBe("/");
    expect(cheminSuite("/reinitialiser")).toBe("/");
    expect(cheminSuite(null)).toBe("/");
    expect(cheminSuite(undefined)).toBe("/");
    expect(cheminSuite(`/${"a".repeat(600)}`)).toBe("/");
  });

  test("le lien vers la connexion porte la page où revenir, sauf depuis l'accueil", () => {
    expect(lienAvecSuite("/connexion", "/")).toBe("/connexion");
    expect(lienAvecSuite("/connexion", "/historique/abc")).toBe("/connexion?suite=%2Fhistorique%2Fabc");
    expect(lienAvecSuite("/inscription", "//exemple.com")).toBe("/inscription");
  });
});
