import { beforeEach, describe, expect, it, vi } from "vitest";

// Les fonctions de Next.js propres à une requête n'existent pas dans les tests.
vi.mock("next/server", () => ({ connection: async () => {} }));
vi.mock("next/cache", () => ({ refresh: () => {} }));

const { moi } = await import("@/server/lecture/comptes");
const { editionEnCours, propositions, historique } = await import("@/server/lecture/edition");
const { participation } = await import("@/server/lecture/organisation");
const { palmares } = await import("@/server/lecture/palmares");
const { proposer, voter, repondre, changerPhase } = await import("@/server/actions/edition");
const { simulationChangerCompte, simulationAllerALaPhase, simulationReinitialiser } = await import(
  "@/server/actions/simulation"
);

async function edition() {
  const r = await editionEnCours();
  if (!r.ok || !r.donnees) throw new Error("édition attendue");
  return r.donnees;
}

beforeEach(async () => {
  await simulationReinitialiser();
});

describe("simulation : comptes", () => {
  it("part sur le PO, administrateur", async () => {
    expect((await moi())?.adminSite).toBe(true);
  });

  it("refuse l'édition à un visiteur", async () => {
    await simulationChangerCompte(null);
    expect(await moi()).toBeNull();
    const r = await editionEnCours();
    expect(r.ok === false && r.erreur).toBe("NON_CONNECTE");
  });
});

describe("simulation : propositions", () => {
  it("commence à l'étape des propositions, sans nommés", async () => {
    const e = await edition();
    expect(e.phase).toBe("propositions");
    expect(e.nommes).toEqual({});
    expect(e.progression.faites).toBe(0);
    expect(e.progression.total).toBe(41);
  });

  it("montre les succès et ce que les autres ont proposé", async () => {
    const r = await propositions("q-m-artiste");
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.donnees.succes.length).toBeGreaterThan(0);
      expect(r.donnees.proposees.length).toBeGreaterThan(0);
    }
  });

  it("enregistre, remplace et retire mes propositions", async () => {
    const succes = await propositions("q-m-artiste");
    if (!succes.ok) throw new Error();
    const [a, b] = succes.donnees.succes;
    expect((await proposer("q-m-artiste", [{ cle: a.cle }, { cle: b.cle }])).ok).toBe(true);
    expect((await proposer("q-m-artiste", [{ cle: "libre:x", titre: "Un artiste libre" }])).ok).toBe(true);
    let e = await edition();
    expect(e.mesPropositions["q-m-artiste"].map((c) => c.cle)).toEqual(["libre:un-artiste-libre"]);
    expect(e.progression.faites).toBe(1);
    await proposer("q-m-artiste", []);
    e = await edition();
    expect(e.mesPropositions["q-m-artiste"]).toBeUndefined();
  });

  it("refuse trop de propositions, un mauvais type, et le vote hors étape", async () => {
    const r = await propositions("q-m-artiste");
    if (!r.ok) throw new Error();
    const quatre = r.donnees.succes.slice(0, 4).map((c) => ({ cle: c.cle }));
    expect((await proposer("q-m-artiste", quatre)).ok).toBe(false);
    const film = await propositions("q-f-top");
    if (!film.ok) throw new Error();
    const mauvais = await proposer("q-m-artiste", [{ cle: film.donnees.succes[0].cle }]);
    expect(mauvais.ok === false && mauvais.erreur).toBe("INVALIDE");
    const hors = await voter("q-m-artiste", []);
    expect(hors.ok === false && hors.erreur).toBe("MAUVAISE_PHASE");
  });

  // « Se choisir soi-même » ne se pose plus ici : le contenu 2026 n'a plus de question sur les membres (17/12).
  // La règle reste testée sur la vraie base (reponses.test.ts, qui-voit-quoi.test.ts).
  it("vérifie les réponses simples, et garde la pire take pour le vote", async () => {
    expect((await repondre("q-note", { type: "note", note: 8 })).ok).toBe(true);
    expect((await repondre("q-note", { type: "note", note: 11 })).ok).toBe(false);
    expect((await repondre("q-f-nombre", { type: "choix", option: "Inconnu" })).ok).toBe(false);
    expect((await repondre("q-f-nombre", { type: "choix", option: "10 à 30" })).ok).toBe(true);
    const take = await repondre("q-take", { type: "choix", option: "GTA VI = flop" });
    expect(take.ok === false && take.erreur).toBe("MAUVAISE_PHASE");
    expect((await repondre("q-note", null)).ok).toBe(true);
  });
});

describe("simulation : étapes, vote et cérémonie", () => {
  it("seul l'administrateur avance, d'une étape à la fois", async () => {
    await simulationChangerCompte("c-parrain");
    const refuse = await changerPhase("e-2026", "nominations");
    expect(refuse.ok === false && refuse.erreur).toBe("INTERDIT");
    await simulationChangerCompte("c-nain");
    const saute = await changerPhase("e-2026", "vote");
    expect(saute.ok === false && saute.erreur).toBe("MAUVAISE_PHASE");
    expect((await changerPhase("e-2026", "nominations")).ok).toBe(true);
    const e = await edition();
    expect(e.nommes["q-m-artiste"].length).toBeGreaterThanOrEqual(1);
  });

  it("ne vote que pour les nommés, dans la limite du podium", async () => {
    await simulationAllerALaPhase("vote");
    const e = await edition();
    const nommes = e.nommes["q-m-artiste"].map((c) => c.cle);
    expect((await voter("q-m-artiste", nommes.slice(0, 3))).ok).toBe(true);
    expect((await voter("q-m-artiste", nommes.slice(0, 4))).ok).toBe(false);
    expect((await voter("q-m-artiste", ["simu:artiste:inconnu"])).ok).toBe(false);
    expect((await edition()).mesVotes["q-m-artiste"].map((c) => c.cle)).toEqual(nommes.slice(0, 3));
  });

  it("cache les résultats aux membres jusqu'à la publication", async () => {
    await simulationAllerALaPhase("ceremonie");
    const admin = await palmares("e-2026");
    expect(admin.ok).toBe(true);
    if (admin.ok) {
      const artiste = admin.donnees.resultats.find((r) => r.question.code === "m-artiste");
      expect(artiste?.classement?.[0].rang).toBe(1);
      expect(admin.donnees.resultats.find((r) => r.question.code === "note")?.moyenne).toBeGreaterThan(0);
    }
    await simulationChangerCompte("c-parrain");
    expect((await palmares("e-2026")).ok).toBe(false);
    expect((await participation("e-2026")).ok).toBe(false);
    await simulationAllerALaPhase("publiee");
    expect((await palmares("e-2026")).ok).toBe(true);
    const h = await historique();
    expect(h.ok && h.donnees.map((x) => x.annee)).toEqual([2026, 2025]);
  });

  it("garde les mots anonymes quand la question est secrète", async () => {
    await simulationAllerALaPhase("publiee");
    const r = await palmares("e-2026");
    if (!r.ok) throw new Error();
    const mots = r.donnees.resultats.find((x) => x.question.code === "mot");
    expect(mots?.reponses?.every((x) => x.membre === null)).toBe(true);
  });
});
