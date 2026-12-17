/** Récap « Mon année » sur une vraie base : pour soi seul, copie privée des réponses secrètes à la fin du vote, jamais les votes. */
import { randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
import { afterAll, describe, expect, it, vi } from "vitest";
import { formatEdition } from "../../../db/editions/format";
import { avecBase } from "./outils-base";

vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined }), headers: async () => new Headers() }));

process.env.CLE_REPONSES = "cle-de-test-des-reponses-secretes-0123456789";

describe.skipIf(!avecBase)("récap personnel (base réelle)", async () => {
  const { eq, like } = await import("drizzle-orm");
  const schema = await import("../../../db/schema");
  const { importerEdition } = await import("../../../db/importer");
  const { db, fermerBase } = await import("@/server/db");
  const { compteDepuisJeton } = await import("@/server/session");
  const { creerSession } = await import("@/server/auth/sessions");
  const comptes = await import("@/server/auth/comptes");
  const awards = await import("@/server/awards/editions");
  const r = await import("@/server/reponses/service");
  const recaps = await import("@/server/reponses/recap");

  const s = randomBytes(3).toString("hex");
  const [groupe] = await db().insert(schema.groupe).values({ nom: `Groupe de test (récap ${s})` }).returning();
  const fichier = formatEdition.parse(JSON.parse(readFileSync("db/editions/2026-the-jungles.json", "utf8")));
  const { editionId } = await importerEdition(db(), fichier, groupe.id);

  async function membreDeTest(nom: string) {
    const cree = await comptes.creerCompte({ identifiant: `r${nom}${s}`, nomAffiche: `${nom}${s}` });
    if (!cree.ok) throw new Error(cree.message);
    await db().insert(schema.membre).values({ groupeId: groupe.id, compteId: cree.donnees.compteId });
    return (await compteDepuisJeton(await creerSession(cree.donnees.compteId)))!;
  }
  const [ana, ben, cam] = [await membreDeTest("ana"), await membreDeTest("ben"), await membreDeTest("cam")];
  const edition = async () => (await awards.lireEdition(editionId))!;
  const questions = await awards.questionsEdition(await edition());
  const q = (code: string) => questions.find((x) => x.code === code)!;
  const artiste = q("m-artiste");
  const [s1, s2, s3, s4] = (await awards.suggestionsQuestion(artiste.id)).map((o) => ({ cle: o.cle }));
  const passer = async (phase: Parameters<typeof r.changerPhase>[2]) => {
    const res = await r.changerPhase(editionId, groupe.id, phase);
    if (!res.ok) throw new Error(res.message);
  };
  const recapDe = async (c: typeof ana) => recaps.recapPourCompte(await edition(), c, groupe.id);

  afterAll(async () => {
    await db().delete(schema.edition).where(eq(schema.edition.groupeId, groupe.id));
    await db().delete(schema.groupe).where(eq(schema.groupe.id, groupe.id));
    await db().delete(schema.compte).where(like(schema.compte.identifiant, `%${s}`));
    await fermerBase();
  });

  it("n'existe pas avant les propositions", async () => {
    await expect(recapDe(ana)).rejects.toMatchObject({ code: "MAUVAISE_PHASE" });
  });

  it("avant la cérémonie, montre mes réponses sans rien sur la bande", async () => {
    await passer("propositions");
    await r.proposer(ana, groupe.id, artiste.id, [s1, s2, s3]);
    await r.proposer(ben, groupe.id, artiste.id, [s1, s4]);
    await r.proposer(cam, groupe.id, artiste.id, [s1, s2]);
    for (const [c, n] of [[ana, 8], [ben, 6], [cam, 4]] as const) await r.repondre(c, groupe.id, q("note").id, { type: "note", note: n });
    await r.repondre(ana, groupe.id, q("mot").id, { type: "mot", texte: "Intense" });
    await r.repondre(ana, groupe.id, q("mood").id, { type: "choix_multiple", options: ["Chill"] });
    const recap = await recapDe(ana);
    expect(recap.reponses.map((x) => x.question.code)).toEqual(["note", "mot", "m-artiste", "mood"]);
    expect(recap.apres).toBe(false);
    expect(recap.noteBande).toBeNull();
    expect(recap.bande).toEqual({ enCommun: null, plusPartage: null, rienQuaMoi: null, participants: 2 });
    expect(recap.sonsBande).toEqual([]);
    expect(JSON.stringify(recap)).not.toContain(ben.id);
    expect((await recapDe(cam)).reponses.find((x) => x.question.code === "mot")).toBeUndefined();
    expect((await recaps.mesRecaps(ana, groupe.id)).map((x) => x.editionId)).toEqual([editionId]);
  });

  it("compte mes choix nommés", async () => {
    await passer("nominations");
    expect((await recapDe(ana)).nommes).toEqual({ miens: 3, propositions: 3 });
  });

  it("à la fin du vote, garde une copie privée de mes réponses secrètes, jamais mes votes", async () => {
    await passer("vote");
    await r.voter(ana, groupe.id, artiste.id, [s2.cle, s1.cle]);
    await r.voter(ben, groupe.id, artiste.id, [s1.cle]);
    await passer("ceremonie");
    const lignes = await db().select().from(schema.recapPrive).where(eq(schema.recapPrive.editionId, editionId));
    expect(lignes.map((l) => l.compteId)).toEqual([ana.id]); // ben n'avait que des votes et une note signée
    expect(Buffer.from(lignes[0].contenuChiffre).toString("latin1")).not.toContain("Intense");
    const recap = await recapDe(ana);
    expect(recap.reponses.find((x) => x.question.code === "mot")?.valeur).toEqual({ type: "mot", texte: "Intense" });
    expect(recap.reponses.find((x) => x.question.code === "mood")?.valeur).toEqual({ type: "choix_multiple", options: ["Chill"] });
    expect(JSON.stringify(recap)).not.toMatch(/"vote"/);
    expect((await recapDe(ben)).reponses.find((x) => x.question.code === "mot")).toBeUndefined();
  });

  it("une fois publié, se complète : la bande, les gagnants, le jumeau de goûts", async () => {
    await passer("publiee");
    const recap = await recapDe(ana);
    expect(recap.apres).toBe(true);
    expect(recap.gagnants).toEqual({ vus: 1, categories: 1 });
    expect(recap.noteBande).toBe(6);
    expect(recap.bande).toMatchObject({ enCommun: 67, participants: 2, plusPartage: { candidat: { cle: s1.cle }, autres: 2 }, rienQuaMoi: { candidat: { cle: s3.cle } } });
    const mesArtistes = recap.reponses.find((x) => x.question.code === "m-artiste")!;
    expect(mesArtistes.autres).toEqual([2, 1, 0]);
    expect(mesArtistes.palmares?.rang).toBe(1);
    expect(recap.jumeau).toMatchObject({ membre: { compteId: cam.id }, communs: 2 });
    expect(recap.reponses.find((x) => x.question.code === "mood")?.totaux).toEqual([{ option: "Chill", nb: 1 }]);
  });
});
