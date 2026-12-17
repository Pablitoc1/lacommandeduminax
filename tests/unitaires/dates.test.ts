import { describe, expect, it } from "vitest";
import { dateLisible, depuisChampDate, versChampDate } from "@/components/dates";

describe("dates à l'heure de Paris", () => {
  it("lit une date d'hiver et d'été", () => {
    expect(dateLisible("2026-12-20T20:00:00.000Z")).toBe("dimanche 20 décembre, 21 h");
    expect(dateLisible("2026-07-14T19:30:00.000Z")).toBe("mardi 14 juillet, 21 h 30");
  });

  it("aller-retour avec un champ datetime-local", () => {
    expect(depuisChampDate("2026-12-20T21:00")).toBe("2026-12-20T20:00:00.000Z");
    expect(depuisChampDate("2026-07-14T21:30")).toBe("2026-07-14T19:30:00.000Z");
    expect(versChampDate("2026-12-20T20:00:00.000Z")).toBe("2026-12-20T21:00");
    expect(depuisChampDate("")).toBeUndefined();
    expect(versChampDate(undefined)).toBe("");
  });
});
