import { describe, expect, it } from "vitest";
import { scorePlausible, LIMITES_COURSE, enEuros } from "@/lib/course-du-rat";

describe("La course du rat : un score possible", () => {
  it("accepte une vraie course, même avec le bonus x2 tout du long", () => {
    expect(scorePlausible({ magot: 1230, billets: 40, duree: 62 })).toBe(true);
    const duree = 90,
      billets = 200;
    const max = 2 * (LIMITES_COURSE.vitesseMax * duree + LIMITES_COURSE.parBillet * billets);
    expect(scorePlausible({ magot: max, billets, duree })).toBe(true);
    expect(scorePlausible({ magot: 0, billets: 0, duree: 0 })).toBe(true);
  });

  it("refuse un magot impossible pour la durée", () => {
    expect(scorePlausible({ magot: 100_000, billets: 10, duree: 30 })).toBe(false);
    expect(scorePlausible({ magot: 500, billets: 2000, duree: 10 })).toBe(false);
  });

  it("refuse les nombres négatifs, à virgule ou une course trop longue", () => {
    expect(scorePlausible({ magot: -1, billets: 0, duree: 10 })).toBe(false);
    expect(scorePlausible({ magot: 10.5, billets: 0, duree: 10 })).toBe(false);
    expect(scorePlausible({ magot: 10, billets: 0, duree: LIMITES_COURSE.dureeMax + 1 })).toBe(false);
  });

  it("écrit les euros comme le jeu", () => {
    expect(enEuros(1230.9).replace(/\s/g, " ")).toBe("1 230 €");
  });
});
