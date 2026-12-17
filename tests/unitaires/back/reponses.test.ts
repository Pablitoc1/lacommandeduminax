/** Phases de l'édition sur une vraie base (B4) : propositions, nominations, vote secret, fin du vote. */
import { randomBytes } from "node:crypto";
import { afterAll, describe, expect, it, vi } from "vitest";
import { edition2026DeTest } from "./edition-de-test";
import { avecBase } from "./outils-base";

vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined }), headers: async () => new Headers() }));

const CLE_TEST = "cle-de-test-des-reponses-secretes-0123456789";
process.env.CLE_REPONSES = CLE_TEST;

describe.skipIf(!avecBase)("phases et réponses (base réelle)", async () => {
  const { eq, inArray, like } = await import("drizzle-orm");
  const schema = await import("../../../db/schema");
  const { importerEdition } = await import("../../../db/importer");
  const { db, fermerBase } = await import("@/server/db");
  const { compteDepuisJeton } = await import("@/server/session");
  const { creerSession } = await import("@/server/auth/sessions");
  const comptes = await import("@/server/auth/comptes");
  const awards = await import("@/server/awards/editions");
  const r = await import("@/server/reponses/service");

  const s = randomBytes(3).toString("hex");
  const [groupe] = await db().insert(schema.groupe).values({ nom: `Groupe de test (réponses ${s})` }).returning();
  const fichier = edition2026DeTest();
  const { editionId } = await importerEdition(db(), fichier, groupe.id);

  async function membreDeTest(nom: string, admin = false) {
    const cree = await comptes.creerCompte({ identifiant: `t${nom}${s}`, nomAffiche: `${nom}${s}` });
    if (!cree.ok) throw new Error(cree.message);
    const id = { donnees: cree.donnees.compteId };
    if (admin) await db().update(schema.compte).set({ adminSite: true }).where(eq(schema.compte.id, id.donnees));
    await db().insert(schema.membre).values({ groupeId: groupe.id, compteId: id.donnees });
    return (await compteDepuisJeton(await creerSession(id.donnees)))!;
  }
  const admin = await membreDeTest("admin", true);
  const [ana, ben, cam, dan] = [await membreDeTest("ana"), await membreDeTest("ben"), await membreDeTest("cam"), await membreDeTest("dan")];

  const questions = await awards.questionsEdition((await awards.lireEdition(editionId))!);
  const q = (code: string) => questions.find((x) => x.code === code)!;
  const artiste = q("m-artiste");
  const [s1, s2, s3, s4, s5, s6] = (await awards.suggestionsQuestion(artiste.id)).map((o) => ({ cle: o.cle }));
  const edition = async () => (await awards.lireEdition(editionId))!;
  const passer = async (phase: Parameters<typeof r.changerPhase>[2]) => {
    const res = await r.changerPhase(editionId, groupe.id, phase);
    if (!res.ok) throw new Error(res.message);
  };

  afterAll(async () => {
    process.env.CLE_REPONSES = CLE_TEST;
    await db().delete(schema.edition).where(eq(schema.edition.groupeId, groupe.id));
    await db().delete(schema.groupe).where(eq(schema.groupe.id, groupe.id));
    await db().delete(schema.fichier).where(eq(schema.fichier.proprietaireId, ben.id));
    await db().delete(schema.compte).where(like(schema.compte.identifiant, `%${s}`));
    await fermerBase();
  });

  it("refuse tout pendant la préparation", async () => {
    await expect(r.proposer(ana, groupe.id, artiste.id, [s1])).rejects.toMatchObject({ code: "MAUVAISE_PHASE" });
    await expect(r.repondre(ana, groupe.id, q("note").id, { type: "note", note: 7 })).rejects.toMatchObject({ code: "MAUVAISE_PHASE" });
  });

  it("avance d'une étape à la fois et retient l'empreinte de la clé à l'ouverture", async () => {
    expect((await r.changerPhase(editionId, groupe.id, "vote")).ok).toBe(false);
    await passer("propositions");
    expect((await edition()).empreinteCle).toMatch(/.{20,}/);
  });

  it("enregistre et remplace les propositions, sans doublon, sans dépasser 3", async () => {
    expect((await r.proposer(ana, groupe.id, artiste.id, [s1, s2, s3, s4])).ok).toBe(false);
    expect((await r.proposer(ana, groupe.id, artiste.id, [s1, s1])).ok).toBe(false);
    expect((await r.proposer(ana, groupe.id, artiste.id, [{ cle: `membre:${ben.id}` }])).ok).toBe(false); // pas un artiste
    expect((await r.proposer(ana, groupe.id, artiste.id, [s4])).ok).toBe(true);
    const libre = await r.proposer(ana, groupe.id, artiste.id, [s1, s2, { cle: "libre:", titre: "Le Groupe Du Quartier" }]);
    expect(libre.ok && libre.donnees.map((c) => c.cle)).toEqual([s1.cle, s2.cle, "libre:le-groupe-du-quartier"]);
    await r.proposer(ben, groupe.id, artiste.id, [s1, s2, s5]);
    await r.proposer(cam, groupe.id, artiste.id, [s1, s3, s6]);
    await r.proposer(dan, groupe.id, artiste.id, [s1, s2, s3]);
    const lignes = await db().select().from(schema.proposition).where(eq(schema.proposition.questionId, artiste.id));
    expect(lignes).toHaveLength(12);
  });

  it("montre ce que les autres ont proposé, compté, sans les noms", async () => {
    const p = await r.propositionsPourCompte(ana, groupe.id, artiste.id);
    expect(p.succes.length).toBeGreaterThan(5);
    expect(p.proposees[0]).toMatchObject({ candidat: { cle: s1.cle }, nb: 3 });
    expect(p.proposees.slice(1, 3).map((x) => [x.candidat.cle, x.nb]).sort()).toEqual([[s2.cle, 2], [s3.cle, 2]].sort());
    expect(JSON.stringify(p)).not.toContain(ben.id);
  });

  it("refuse de se choisir soi-même", async () => {
    const surprise = q("t-membre");
    expect((await r.repondre(ana, groupe.id, surprise.id, { type: "membre", compteId: ana.id })).ok).toBe(false);
    expect((await r.repondre(ana, groupe.id, surprise.id, { type: "membre", compteId: ben.id })).ok).toBe(true);
  });

  it("garde les réponses secrètes chiffrées, sans lien visible avec le compte", async () => {
    await r.repondre(ana, groupe.id, q("note").id, { type: "note", note: 8 });
    await r.repondre(ben, groupe.id, q("note").id, { type: "note", note: 6 });
    await r.repondre(ana, groupe.id, q("mot").id, { type: "mot", texte: "Intense" });
    await r.repondre(ben, groupe.id, q("mot").id, { type: "mot", texte: "Calme" });
    await r.repondre(ana, groupe.id, q("f-nombre").id, { type: "choix", option: "10 à 30" });
    expect((await r.repondre(ana, groupe.id, q("f-nombre").id, { type: "choix", option: "Nulle part" })).ok).toBe(false);
    const secretes = await db().select().from(schema.reponseSecrete).where(eq(schema.reponseSecrete.questionId, q("mot").id));
    expect(secretes).toHaveLength(2);
    const brut = JSON.stringify(secretes.map((l) => [l.cle, Buffer.from(l.valeurChiffree).toString("latin1")]));
    expect(brut).not.toContain("Intense");
    expect(brut).not.toContain(ana.id);
    const signee = await db().select().from(schema.reponseSignee).where(eq(schema.reponseSignee.questionId, q("note").id));
    expect(signee).toHaveLength(2);
  });

  it("un moment garde une photo envoyée par soi, jamais celle d'un autre", async () => {
    const { registre } = await import("@/server/fichiers/registre");
    const photoId = (await import("node:crypto")).randomUUID();
    await registre().ajouter({ id: photoId, proprietaireId: ben.id, type: "image", mime: "image/webp", chemin: `images/${photoId}.webp`, cheminVignette: `images/${photoId}-v.webp`, taille: 10, largeur: 4, hauteur: 3, pret: true, echoue: false });
    expect((await r.repondre(cam, groupe.id, q("moment").id, { type: "moment", mediaId: photoId })).ok).toBe(false);
    expect((await r.repondre(ben, groupe.id, q("moment").id, { type: "moment" })).ok).toBe(false);
    const res = await r.repondre(ben, groupe.id, q("moment").id, { type: "moment", texte: "Le concert", mediaId: photoId });
    expect(res.ok && res.donnees).toEqual({ type: "moment", texte: "Le concert", media: { id: photoId, type: "image", url: `/api/fichiers/${photoId}`, vignette: `/api/fichiers/${photoId}?taille=vignette`, pret: true } });
  });

  it("rend à chacun ses propres réponses et sa progression", async () => {
    const e = await r.editionPourCompte(await edition(), ana, groupe.id);
    expect(e.mesPropositions[artiste.id].map((c) => c.cle)).toEqual([s1.cle, s2.cle, "libre:le-groupe-du-quartier"]);
    expect(e.mesReponses[q("mot").id]).toEqual({ type: "mot", texte: "Intense" });
    expect(e.mesReponses[q("note").id]).toEqual({ type: "note", note: 8 });
    expect(e.progression).toEqual({ faites: 5, total: 43 });
    expect(e.nommes).toEqual({});
    const autre = await r.editionPourCompte(await edition(), cam, groupe.id);
    expect(autre.mesReponses).toEqual({});
  });

  it("fige les nommés au passage aux nominations (ex æquo gardés)", async () => {
    await passer("nominations");
    const e = await r.editionPourCompte(await edition(), ana, groupe.id);
    // s1 (4), s2 (3), s3 (2), s5, s6 et le texte libre (1) : 6 candidats pour 8 places, tous nommés (s4 n'est plus proposé).
    expect(e.nommes[artiste.id].map((c) => c.cle)).toEqual(expect.arrayContaining([s1.cle, s2.cle, s3.cle, s5.cle, s6.cle, "libre:le-groupe-du-quartier"]));
    expect(e.nommes[artiste.id]).toHaveLength(6);
    await expect(r.proposer(ana, groupe.id, artiste.id, [s1])).rejects.toMatchObject({ code: "MAUVAISE_PHASE" });
  });

  it("laisse l'administrateur retirer une proposition hors sujet avant le vote, nommés recalculés", async () => {
    const avant = await r.propositionsAModerer(await edition());
    const cat = avant.find((c) => c.question.id === artiste.id)!;
    expect(cat.proposees.find((p) => p.candidat.cle === "libre:le-groupe-du-quartier")).toMatchObject({ nb: 1, nomme: true });
    expect(JSON.stringify(avant)).not.toContain(ana.id);
    expect((await r.retirerProposition(groupe.id, artiste.id, "libre:le-groupe-du-quartier")).ok).toBe(true);
    expect((await r.retirerProposition(groupe.id, artiste.id, "libre:le-groupe-du-quartier")).ok).toBe(false);
    const e = await r.editionPourCompte(await edition(), ana, groupe.id);
    expect(e.nommes[artiste.id].map((c) => c.cle)).not.toContain("libre:le-groupe-du-quartier");
    expect(e.nommes[artiste.id]).toHaveLength(5);
    expect(e.mesPropositions[artiste.id].map((c) => c.cle)).toEqual([s1.cle, s2.cle]);
  });

  it("rouvre les propositions pendant les nominations, puis recalcule les nommés", async () => {
    expect((await r.changerPhase(editionId, groupe.id, "propositions")).ok).toBe(true);
    const ouverte = await r.editionPourCompte(await edition(), ana, groupe.id);
    expect(ouverte.nommes).toEqual({});
    expect((await r.propositionsAModerer(await edition())).flatMap((c) => c.proposees).some((p) => p.nomme)).toBe(false);
    await passer("nominations");
    expect((await r.editionPourCompte(await edition(), ana, groupe.id)).nommes[artiste.id]).toHaveLength(5);
    expect((await r.changerPhase(editionId, groupe.id, "preparation")).ok).toBe(false);
  });

  it("enregistre les dates prévues et le lien de la cérémonie", async () => {
    const calendrier = { dates: { vote: "2026-12-20T20:00:00.000Z" }, lienCeremonie: "https://discord.gg/exemple" };
    const res = await r.reglerCalendrier(editionId, groupe.id, calendrier);
    expect(res.ok && res.donnees.calendrier).toEqual(calendrier);
    expect((await r.editionPourCompte(await edition(), ana, groupe.id)).calendrier).toEqual(calendrier);
  });

  it("n'accepte les votes que pour les nommés, pendant le vote", async () => {
    await expect(r.voter(ana, groupe.id, artiste.id, [s1.cle])).rejects.toMatchObject({ code: "MAUVAISE_PHASE" });
    await passer("vote");
    expect((await r.retirerProposition(groupe.id, artiste.id, s6.cle)).ok).toBe(false); // trop tard
    expect(await r.propositionsAModerer(await edition())).toEqual([]);
    expect((await r.voter(ana, groupe.id, artiste.id, [s4.cle])).ok).toBe(false);
    expect((await r.voter(ana, groupe.id, artiste.id, [s1.cle, s2.cle, s3.cle, s5.cle])).ok).toBe(false);
    expect((await r.voter(ana, groupe.id, artiste.id, [s3.cle])).ok).toBe(true);
    expect((await r.voter(ana, groupe.id, artiste.id, [s2.cle, s1.cle, s3.cle])).ok).toBe(true); // vote modifié
    await r.voter(ben, groupe.id, artiste.id, [s1.cle, s2.cle]);
    await r.voter(cam, groupe.id, artiste.id, [s1.cle, s3.cle]);
    const e = await r.editionPourCompte(await edition(), ana, groupe.id);
    expect(e.mesVotes[artiste.id].map((c) => c.cle)).toEqual([s2.cle, s1.cle, s3.cle]);
    expect(e.progression).toEqual({ faites: 1, total: 19 });
    const lignes = await db().select().from(schema.reponseSecrete).where(eq(schema.reponseSecrete.questionId, artiste.id));
    expect(lignes).toHaveLength(3);
  });

  it("pendant le vote, la pire take se choisit parmi les prédictions de l'an dernier, prénoms compris", async () => {
    const take = q("take");
    expect(take.etape).toBe("vote");
    const mariage = take.options!.find((o) => o.startsWith("Le mariage"))!;
    expect(mariage).not.toContain("{");
    expect((await r.repondre(ana, groupe.id, take.id, { type: "choix", option: "Le mariage de {gobelin}" })).ok).toBe(false);
    expect((await r.repondre(ana, groupe.id, take.id, { type: "choix", option: mariage })).ok).toBe(true);
    expect((await r.editionPourCompte(await edition(), ana, groupe.id)).progression).toEqual({ faites: 2, total: 19 });
  });

  it("montre à l'organisation qui a participé, sans le contenu", async () => {
    const p = await r.participationEdition(await edition(), groupe.id);
    const faites = Object.fromEntries(p.participants.map((x) => [x.membre.compteId, x.faites]));
    expect(p.total).toBe(19);
    expect(faites[ana.id]).toBe(2);
    expect(faites[dan.id]).toBe(0);
  });

  it("efface les votes et réponses d'un compte désactivé, secrets compris", async () => {
    await r.voter(dan, groupe.id, artiste.id, [s3.cle]);
    expect(await db().select().from(schema.reponseSecrete).where(eq(schema.reponseSecrete.questionId, artiste.id))).toHaveLength(4);
    const res = await comptes.changerActivation(admin, dan.id, false);
    expect(res.ok).toBe(true);
    expect(await db().select().from(schema.reponseSecrete).where(eq(schema.reponseSecrete.questionId, artiste.id))).toHaveLength(3);
  });

  it("bloque les réponses si la clé du serveur a changé", async () => {
    process.env.CLE_REPONSES = "une-autre-cle-de-test-tout-aussi-longue-000";
    await expect(r.voter(ana, groupe.id, artiste.id, [s1.cle])).rejects.toMatchObject({ code: "MAUVAISE_PHASE" });
    await expect(r.changerPhase(editionId, groupe.id, "ceremonie")).rejects.toMatchObject({ code: "MAUVAISE_PHASE" });
    process.env.CLE_REPONSES = CLE_TEST;
  });

  it("à la fin du vote : calcule les totaux puis efface toutes les réponses secrètes", async () => {
    await passer("ceremonie");
    const ids = questions.map((x) => x.id);
    expect(await db().select().from(schema.reponseSecrete).where(inArray(schema.reponseSecrete.questionId, ids))).toHaveLength(0);
    const p = await r.palmaresEdition(await edition());
    const cat = p.resultats.find((x) => x.question.id === artiste.id)!;
    // ana : s2 3, s1 2, s3 1 ; ben : s1 3, s2 2 ; cam : s1 3, s3 2 → s1 8, s2 5, s3 3.
    expect(cat.classement!.slice(0, 3).map((l) => [l.candidat.cle, l.points, l.rang])).toEqual([
      [s1.cle, 8, 1],
      [s2.cle, 5, 2],
      [s3.cle, 3, 3],
    ]);
    expect(cat.nbReponses).toBe(3);
    const note = p.resultats.find((x) => x.question.code === "note")!;
    expect(note.moyenne).toBe(7);
    expect(note.reponses?.map((x) => x.membre?.compteId).sort()).toEqual([ana.id, ben.id].sort());
    const mot = p.resultats.find((x) => x.question.code === "mot")!;
    expect(mot.reponses?.map((x) => x.membre)).toEqual([null, null]);
    expect(mot.reponses?.map((x) => (x.valeur.type === "mot" ? x.valeur.texte : "")).sort()).toEqual(["Calme", "Intense"]);
    const films = p.resultats.find((x) => x.question.code === "f-nombre")!;
    expect(films.totaux).toEqual([{ libelle: "10 à 30", candidat: undefined, nb: 1 }]);
    expect(films.reponses).toBeUndefined();
    const take = p.resultats.find((x) => x.question.code === "take")!;
    expect(take.totaux).toEqual([{ libelle: q("take").options!.find((o) => o.startsWith("Le mariage")), candidat: undefined, nb: 1 }]);
    const surprise = p.resultats.find((x) => x.question.code === "t-membre")!;
    expect(surprise.totaux?.[0]).toMatchObject({ nb: 1, candidat: { cle: `membre:${ben.id}` } });
    const moment = p.resultats.find((x) => x.question.code === "moment")!;
    expect(moment.reponses?.[0]).toMatchObject({ membre: { compteId: ben.id }, valeur: { texte: "Le concert", media: { type: "image" } } });
    expect(p.predictionsPrecedentes).toBeNull();
  });

  it("puis publie, et plus rien ne bouge", async () => {
    await passer("publiee");
    expect((await r.changerPhase(editionId, groupe.id, "ceremonie")).ok).toBe(false);
    await expect(r.repondre(ana, groupe.id, q("note").id, { type: "note", note: 2 })).rejects.toMatchObject({ code: "MAUVAISE_PHASE" });
  });
});
