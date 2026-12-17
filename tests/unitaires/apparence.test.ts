import { describe, expect, it } from "vitest";
import { lireApparence, SCRIPT_APPARENCE, themePour, type Apparence } from "@/components/site/apparence";

/** Rejoue le script du <head> dans un faux navigateur : il doit donner le même thème que themePour. */
function jouerScript(cookie: string, appareilSombre: boolean) {
  const dataset: Record<string, string> = {};
  const metas = [{ content: "", setAttribute(_: string, v: string) { this.content = v; } }];
  const ecoutes: string[] = [];
  const document = {
    cookie,
    documentElement: { dataset },
    querySelectorAll: () => metas,
    addEventListener: (nom: string) => ecoutes.push(nom),
  };
  const matchMedia = () => ({ matches: appareilSombre, addEventListener: (nom: string) => ecoutes.push(`media:${nom}`) });
  new Function("document", "matchMedia", SCRIPT_APPARENCE)(document, matchMedia);
  return { dataset, barre: metas[0].content, ecoutes };
}

describe("apparence : clair, sombre ou automatique", () => {
  it("lit le cookie, Automatique par défaut et pour toute valeur inconnue", () => {
    expect(lireApparence("")).toBe("auto");
    expect(lireApparence("apparence=sombre")).toBe("sombre");
    expect(lireApparence("session=abc; apparence=clair; autre=1")).toBe("clair");
    expect(lireApparence("apparence=rose")).toBe("auto");
    expect(lireApparence("monapparence=sombre")).toBe("auto");
  });

  it("Automatique suit l'appareil, Clair et Sombre l'emportent sur lui", () => {
    expect(themePour("auto", true)).toBe("sombre");
    expect(themePour("auto", false)).toBe("clair");
    expect(themePour("clair", true)).toBe("clair");
    expect(themePour("sombre", false)).toBe("sombre");
  });

  it("le script du <head> donne le même thème, colore la barre du téléphone et suit l'appareil", () => {
    const cas: [string, boolean, Apparence][] = [
      ["", true, "auto"],
      ["", false, "auto"],
      ["apparence=clair", true, "clair"],
      ["x=1; apparence=sombre", false, "sombre"],
    ];
    for (const [cookie, sombre, apparence] of cas) {
      const { dataset, barre, ecoutes } = jouerScript(cookie, sombre);
      const theme = themePour(apparence, sombre);
      expect(dataset).toEqual({ theme, apparence });
      expect(barre).toBe(theme === "sombre" ? "#14181a" : "#e4e8ea");
      expect(ecoutes).toContain("media:change");
    }
  });
});
