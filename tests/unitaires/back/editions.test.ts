/** Fichiers d'édition et import (B3), sur une vraie base, dans un groupe de test à part. */
import { readFileSync } from "node:fs";
import { afterAll, describe, expect, it } from "vitest";
import { formatEdition, type FichierEdition } from "../../../db/editions/format";
import { avecBase } from "./outils-base";

const lire = (nom: string) => JSON.parse(readFileSync(`db/editions/${nom}`, "utf8"));
const f2025 = formatEdition.parse(lire("2025-the-jungles.json"));
const f2026 = formatEdition.parse(lire("2026-the-jungles.json"));
const copie = (f: FichierEdition): FichierEdition => structuredClone(f);

describe("fichiers d'édition", () => {
  it("2025 et 2026 sont valides", () => {
    expect(f2026.themes.flatMap((t) => t.questions)).toHaveLength(42);
    expect(f2025.origine).toBe("archive");
    expect(f2025.resultats?.["m-artiste"]?.[0]).toBe("La Rvfleuze");
  });

  it("refuse une catégorie sans vote, un code en double, des résultats hors archive", () => {
    const sansVote = copie(f2026);
    const cat = sansVote.themes[1].questions.find((q) => q.type === "categorie")!;
    cat.maxVote = 0;
    expect(formatEdition.safeParse(sansVote).success).toBe(false);
    const doublon = copie(f2026);
    doublon.themes[0].questions[1].code = doublon.themes[0].questions[0].code;
    expect(formatEdition.safeParse(doublon).success).toBe(false);
    expect(formatEdition.safeParse({ ...copie(f2026), resultats: { note: ["x"] } }).success).toBe(false);
  });
});

describe.skipIf(!avecBase)("import des éditions (base réelle)", async () => {
  const { eq } = await import("drizzle-orm");
  const schema = await import("../../../db/schema");
  const { importerEdition } = await import("../../../db/importer");
  const { db, fermerBase } = await import("@/server/db");
  const awards = await import("@/server/awards/editions");

  const [groupe] = await db().insert(schema.groupe).values({ nom: "Groupe de test (import)" }).returning();
  afterAll(async () => {
    await db().delete(schema.edition).where(eq(schema.edition.groupeId, groupe.id));
    await db().delete(schema.groupe).where(eq(schema.groupe.id, groupe.id));
    await fermerBase();
  });

  it("importe 2026 en préparation, avec ses thèmes, questions et suggestions", async () => {
    const r = await importerEdition(db(), f2026, groupe.id);
    expect(r.questions).toBe(42);
    expect(r.avertissements).toEqual([]);
    const e = (await awards.lireEdition(r.editionId))!;
    expect(e.phase).toBe("preparation");
    const questions = await awards.questionsEdition(e);
    expect(questions.map((q) => q.code).slice(0, 3)).toEqual(["note", "mot", "moment"]);
    expect(awards.enThemes(questions).map((t) => t.nom)[0]).toBe("Ton année");
    const artiste = questions.find((q) => q.code === "m-artiste")!;
    expect(artiste).toMatchObject({ type: "categorie", maxChoix: 3, maxVote: 3, secrete: true, source: "artiste" });
    expect((await awards.suggestionsQuestion(artiste.id)).length).toBeGreaterThan(5);
  });

  it("se rejoue sans doublon", async () => {
    const avant = await db().select().from(schema.question).where(eq(schema.question.code, "m-artiste"));
    const r = await importerEdition(db(), f2026, groupe.id);
    const apres = await db().select().from(schema.question).where(eq(schema.question.code, "m-artiste"));
    expect(r.questions).toBe(42);
    expect(apres.map((q) => q.id).sort()).toEqual(avant.map((q) => q.id).sort());
  });

  it("aux propositions, suit le fichier sans rien perdre : questions ajoutées, retirées ou changées si personne n'y a répondu", async () => {
    const [e] = await db().select().from(schema.edition).where(eq(schema.edition.groupeId, groupe.id));
    await db().update(schema.edition).set({ phase: "propositions" }).where(eq(schema.edition.id, e.id));
    const [ami] = await db().insert(schema.compte).values({ identifiant: `t-import-${Date.now().toString(36)}`, nomAffiche: "import" }).returning();
    const avant = await awards.questionsEdition((await awards.lireEdition(e.id))!);
    const id = (code: string) => avant.find((q) => q.code === code)!.id;
    // Quelqu'un a déjà donné sa note et répondu au moment ; personne n'a écrit son mot.
    await db().insert(schema.reponseSignee).values([
      { questionId: id("note"), compteId: ami.id, valeur: 7 },
      { questionId: id("moment"), compteId: ami.id, valeur: "un souvenir" },
    ]);
    const modifie = copie(f2026);
    const ton = modifie.themes[0].questions;
    const note = ton.find((q) => q.code === "note")!;
    note.titre = "Ton année 2026, en note";
    note.secrete = true; // déjà des réponses : la forme reste
    ton.find((q) => q.code === "mot")!.secrete = true; // personne : la forme suit
    modifie.themes[0].questions = ton.filter((q) => q.code !== "moment"); // retirée, mais déjà des réponses : gardée
    modifie.themes.at(-1)!.questions = []; // un thème vidé disparaît
    modifie.themes[1].questions.push({ ...note, code: "nouvelle", titre: "Nouvelle", secrete: false });
    const r = await importerEdition(db(), modifie, groupe.id);
    expect(r.avertissements.join(" ")).toMatch(/note : déjà des réponses, changement ignoré \(secrete\)/);
    expect(r.avertissements.join(" ")).toMatch(/déjà des réponses, questions gardées malgré leur retrait du fichier : moment/);
    const apres = await awards.questionsEdition((await awards.lireEdition(e.id))!);
    expect(apres.find((q) => q.code === "note")).toMatchObject({ titre: "Ton année 2026, en note", secrete: false });
    expect(apres.find((q) => q.code === "mot")?.secrete).toBe(true);
    expect(apres.some((q) => q.code === "moment")).toBe(true);
    expect(apres.some((q) => q.code === "nouvelle")).toBe(true);
    const vide = f2026.themes.at(-1)!;
    expect(f2026.themes.at(-1)!.questions.some((q) => apres.some((a) => a.code === q.code))).toBe(false);
    expect(awards.enThemes(apres).map((t) => t.nom)).not.toContain(vide.nom);
    expect((await awards.lireEdition(e.id))!.phase).toBe("propositions");

    // Le fichier d'origine revient : « moment » retrouve sa place, « nouvelle » part (personne n'y a répondu).
    const retour = await importerEdition(db(), f2026, groupe.id);
    expect(retour.avertissements).toEqual([]);
    const remis = await awards.questionsEdition((await awards.lireEdition(e.id))!);
    expect(remis.some((q) => q.code === "nouvelle")).toBe(false);
    expect(awards.enThemes(remis).map((t) => t.nom)).toContain(vide.nom);
    await db().delete(schema.compte).where(eq(schema.compte.id, ami.id));
  });

  it("après les propositions, protège l'édition : textes corrigés, forme et liste des questions intactes", async () => {
    const [e] = await db().select().from(schema.edition).where(eq(schema.edition.groupeId, groupe.id));
    await db().update(schema.edition).set({ phase: "vote" }).where(eq(schema.edition.id, e.id));
    const modifie = copie(f2026);
    const note = modifie.themes[0].questions[0];
    note.titre = "Ton année 2026, notée";
    note.secrete = true;
    modifie.themes[0].questions.splice(1, 1); // « mot » retiré
    modifie.themes[0].questions.push({ ...note, code: "nouvelle", titre: "Nouvelle" });
    const r = await importerEdition(db(), modifie, groupe.id);
    expect(r.avertissements.join(" ")).toMatch(/note.*secrete/);
    expect(r.avertissements.join(" ")).toMatch(/nouvelle/);
    expect(r.avertissements.join(" ")).toMatch(/mot/);
    const questions = await awards.questionsEdition((await awards.lireEdition(e.id))!);
    const n = questions.find((q) => q.code === "note")!;
    expect(n.titre).toBe("Ton année 2026, notée");
    expect(n.secrete).toBe(false);
    expect(questions.some((q) => q.code === "mot")).toBe(true);
    expect(questions.some((q) => q.code === "nouvelle")).toBe(false);
    await db().update(schema.edition).set({ phase: "propositions" }).where(eq(schema.edition.id, e.id));
  });

  it("en préproduction, une édition ouverte suit le fichier : remise en préparation seulement si la forme change", async () => {
    const [e] = await db().select().from(schema.edition).where(eq(schema.edition.groupeId, groupe.id));
    const pareil = await importerEdition(db(), f2026, groupe.id, { recommencerSiOuverte: true });
    expect(pareil.avertissements.join(" ")).not.toMatch(/remise en préparation/);
    expect((await awards.lireEdition(e.id))!.phase).toBe("propositions");

    const modifie = copie(f2026);
    modifie.themes[0].questions[0].secrete = true;
    const r = await importerEdition(db(), modifie, groupe.id, { recommencerSiOuverte: true });
    expect(r.avertissements).toEqual(["forme des questions changée : édition remise en préparation, réponses de test effacées"]);
    const apres = (await awards.lireEdition(e.id))!;
    expect(apres.phase).toBe("preparation");
    const questions = await awards.questionsEdition(apres);
    expect(questions).toHaveLength(42);
    expect(questions.find((q) => q.code === "note")?.secrete).toBe(true);
    expect((await importerEdition(db(), f2026, groupe.id)).avertissements).toEqual([]);
  });

  it("importe l'archive 2025 publiée avec ses résultats, et remplit « l'an dernier »", async () => {
    const r = await importerEdition(db(), f2025, groupe.id);
    const archive = (await awards.lireEdition(r.editionId))!;
    expect(archive.phase).toBe("publiee");
    expect((await awards.editionsPubliees(groupe.id)).map((x) => x.annee)).toEqual([2025]);
    const resultats = await awards.resultatsTexte(await awards.questionsEdition(archive));
    expect(resultats.find((x) => x.question.code === "m-artiste")?.totaux?.[0].libelle).toBe("La Rvfleuze");
    // Les gagnants de l'archive deviennent des œuvres, pour leurs affiches dans le récap de la bande.
    const artisteGagnant = resultats.find((x) => x.question.code === "m-artiste")?.totaux?.[0].candidat;
    expect(artisteGagnant).toMatchObject({ genre: "oeuvre", oeuvre: { type: "artiste", titre: "La Rvfleuze" } });
    expect(artisteGagnant?.cle).toMatch(/^manuel:artiste:/);
    // Le récap de tout le monde 2025 : un paquet de cartes, une par thème, signé par tout le monde.
    const { palmaresEdition } = await import("@/server/reponses/service");
    const { paquetTous } = await import("@/lib/cartes");
    const paquet = paquetTous(await palmaresEdition(archive));
    expect(paquet.membre).toBeNull();
    expect(paquet.source).toBe("tous");
    expect(paquet.cartes.map((c) => c.id)).toEqual(expect.arrayContaining(["annee", "musique", "cinema", "global"]));
    expect(paquet.cartes.find((c) => c.id === "musique")?.heros).not.toBeNull();
    expect(paquet.ticket.sections.length).toBeGreaterThan(0);
    const courante = (await awards.editionCourante(groupe.id))!;
    expect(courante.annee).toBe(2026);
    const artiste = (await awards.questionsEdition(courante)).find((q) => q.code === "m-artiste")!;
    expect(artiste.lAnDernier).toEqual(f2025.resultats!["m-artiste"].slice(0, 4));
  });
});
