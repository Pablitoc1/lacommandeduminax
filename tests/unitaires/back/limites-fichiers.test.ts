/**
 * Limites des envois (place libre sur le disque, quota par compte) et ménage des envois abandonnés,
 * sur une vraie base et un dossier temporaire. docs/securite/2026-12-16-avant-production.md, P2.
 */
import { randomBytes, randomUUID } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, afterEach, describe, expect, it, vi } from "vitest";
import { formatEdition } from "../../../db/editions/format";
import { avecBase } from "./outils-base";

const cookie = vi.hoisted(() => ({ jeton: undefined as string | undefined }));
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: (nom: string) => (cookie.jeton ? { name: nom, value: cookie.jeton } : undefined) }),
  headers: async () => new Headers(),
}));

describe.skipIf(!avecBase)("limites des envois et ménage (base réelle)", async () => {
  const dossier = mkdtempSync(path.join(tmpdir(), "minax-limites-"));
  process.env.DOSSIER_FICHIERS = dossier;
  process.env.DONNEES = "base";

  const { eq, inArray, like } = await import("drizzle-orm");
  const schema = await import("../../../db/schema");
  const { importerEdition } = await import("../../../db/importer");
  const { db, fermerBase } = await import("@/server/db");
  const { creerSession } = await import("@/server/auth/sessions");
  const comptes = await import("@/server/auth/comptes");
  const limites = await import("@/server/fichiers/limites");
  const routeEnvoi = await import("@/app/api/fichiers/route");

  const s = randomBytes(3).toString("hex");
  async function compteDeTest(nom: string) {
    const r = await comptes.creerCompte({ identifiant: `tl${nom}${s}`, nomAffiche: `${nom}${s}` });
    if (!r.ok) throw new Error(r.message);
    return r.donnees.compteId;
  }
  const ana = await compteDeTest("ana");
  const ben = await compteDeTest("ben");

  // Une édition dans un groupe à part, pour rattacher une photo à une réponse signée (question « moment »).
  const [groupe] = await db().insert(schema.groupe).values({ nom: `Groupe de test (limites ${s})` }).returning();
  const fichierEdition = formatEdition.parse(JSON.parse(readFileSync("db/editions/2026-the-jungles.json", "utf8")));
  const { editionId } = await importerEdition(db(), fichierEdition, groupe.id);
  const [moment] = await db().select().from(schema.question).where(eq(schema.question.editionId, editionId)).then((qs) => qs.filter((q) => q.code === "moment"));

  const ilYA = (heures: number) => new Date(Date.now() - heures * 3600_000);
  async function fiche(proprietaireId: string, options: { creeLe?: Date; taille?: number; pret?: boolean; echoue?: boolean; surDisque?: boolean } = {}) {
    const id = randomUUID();
    const chemin = `images/${id}.webp`;
    if (options.surDisque) {
      mkdirSync(path.join(dossier, "images"), { recursive: true });
      writeFileSync(path.join(dossier, chemin), "x");
    }
    await db()
      .insert(schema.fichier)
      .values({
        id,
        proprietaireId,
        type: "image",
        mime: "image/webp",
        chemin,
        cheminVignette: null,
        taille: options.taille ?? 10,
        pret: options.pret ?? true,
        echoue: options.echoue ?? false,
        ...(options.creeLe ? { creeLe: options.creeLe } : {}),
      });
    return id;
  }
  const existe = async (id: string) => (await db().select().from(schema.fichier).where(eq(schema.fichier.id, id))).length === 1;

  afterEach(() => {
    delete process.env.FICHIERS_PLACE_MIN_MO;
    delete process.env.FICHIERS_QUOTA_MO;
  });

  afterAll(async () => {
    await db().delete(schema.edition).where(eq(schema.edition.groupeId, groupe.id));
    await db().delete(schema.groupe).where(eq(schema.groupe.id, groupe.id));
    await db().delete(schema.fichier).where(inArray(schema.fichier.proprietaireId, [ana, ben]));
    await db().delete(schema.compte).where(like(schema.compte.identifiant, `tl%${s}`));
    await fermerBase();
    rmSync(dossier, { recursive: true, force: true });
    delete process.env.DONNEES;
  });

  it("refuse tout envoi quand le disque n'a plus assez de place libre", async () => {
    expect((await limites.verifierPlace(ana, 1000)).ok).toBe(true);
    process.env.FICHIERS_PLACE_MIN_MO = String(1024 * 1024 * 1024); // un seuil qu'aucun disque n'atteint
    const r = await limites.verifierPlace(ana, 1000);
    expect(!r.ok && r.erreur).toBe("FICHIER_REFUSE");
    expect(!r.ok && r.message).toMatch(/Plus de place/);
  });

  it("refuse un envoi qui dépasserait le quota du compte, sans gêner les autres comptes", async () => {
    process.env.FICHIERS_QUOTA_MO = "1";
    await fiche(ana, { taille: 900 * 1024 });
    await fiche(ana, { taille: 5 * 1024 * 1024, echoue: true }); // une vidéo échouée ne compte pas
    expect(await limites.espaceUtilise(ana)).toBe(900 * 1024);
    const r = await limites.verifierPlace(ana, 200 * 1024);
    expect(!r.ok && r.erreur).toBe("FICHIER_REFUSE");
    expect((await limites.verifierPlace(ana, 50 * 1024)).ok).toBe(true);
    expect((await limites.verifierPlace(ben, 200 * 1024)).ok).toBe(true);
    // Sans taille annoncée, on compte le pire cas (100 Mo).
    expect((await limites.verifierPlace(ben, null)).ok).toBe(false);
  });

  it("la route d'envoi refuse avant de recevoir le fichier", async () => {
    process.env.FICHIERS_QUOTA_MO = "1";
    cookie.jeton = await creerSession(ana);
    const r = await routeEnvoi.POST(
      new Request("http://localhost:3000/api/fichiers", {
        method: "POST",
        body: new Uint8Array(200 * 1024),
        headers: { origin: "http://localhost:3000", "content-length": String(200 * 1024) },
      }),
    );
    expect(r.status).toBe(400);
    expect(await r.json()).toMatchObject({ ok: false, erreur: "FICHIER_REFUSE" });
    cookie.jeton = undefined;
  });

  it("ménage : efface les envois jamais utilisés depuis 24 h, garde tout le reste", async () => {
    await db().delete(schema.fichier).where(inArray(schema.fichier.proprietaireId, [ana, ben]));
    const abandonne = await fiche(ben, { creeLe: ilYA(30), surDisque: true });
    const recent = await fiche(ben, { creeLe: ilYA(2) });
    const photoProfil = await fiche(ben, { creeLe: ilYA(30) });
    const dansUneReponse = await fiche(ben, { creeLe: ilYA(30) });
    const videoEnAttente = await fiche(ben, { creeLe: ilYA(30), pret: false });
    await db().update(schema.compte).set({ photoId: photoProfil }).where(eq(schema.compte.id, ben));
    await db().insert(schema.reponseSignee).values({ questionId: moment.id, compteId: ben, valeur: { type: "moment", fichierId: dansUneReponse } });

    expect(await limites.menageFichiers()).toBeGreaterThanOrEqual(1);
    expect(await existe(abandonne)).toBe(false);
    expect(existsSync(path.join(dossier, `images/${abandonne}.webp`))).toBe(false);
    for (const garde of [recent, photoProfil, dansUneReponse, videoEnAttente]) expect(await existe(garde)).toBe(true);
  });

  it("ménage : ne touche à rien tant qu'une édition ouverte a une question « moment » secrète", async () => {
    const abandonne = await fiche(ben, { creeLe: ilYA(30) });
    await db().update(schema.question).set({ secrete: true }).where(eq(schema.question.id, moment.id));
    await db().update(schema.edition).set({ phase: "vote" }).where(eq(schema.edition.id, editionId));
    expect(await limites.menageFichiers()).toBe(0);
    expect(await existe(abandonne)).toBe(true);
    await db().update(schema.edition).set({ phase: "publiee" }).where(eq(schema.edition.id, editionId));
    await limites.menageFichiers();
    expect(await existe(abandonne)).toBe(false);
  });
});
