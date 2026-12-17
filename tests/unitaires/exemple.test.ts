import { describe, expect, it } from "vitest";

// Test minimal pour que `npm run test` ait quelque chose à lancer.
// À remplacer par le testeur.
describe("socle", () => {
  it("fait tourner Vitest", () => {
    expect(1 + 1).toBe(2);
  });
});
