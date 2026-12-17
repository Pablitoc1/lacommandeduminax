/**
 * Règles d'accès sur une vraie base PostgreSQL (migrations appliquées).
 * Sans DATABASE_URL, ces tests sont sautés en local ; en vérification automatique (CI), ils sont obligatoires.
 */
import { randomBytes } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { avecBase } from "./outils-base";

let jetonCookie: string | undefined;
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => (jetonCookie ? { value: jetonCookie } : undefined) }),
}));

describe.skipIf(!avecBase)("règles d'accès (base réelle)", async () => {
  const { inArray } = await import("drizzle-orm");
  const schema = await import("../../../db/schema");
  const { db, fermerBase, baseRepond } = await import("@/server/db");
  const { idCommunaute } = await import("@/server/communaute");
  const { empreinteJeton, compteDepuisJeton } = await import("@/server/session");
  const acces = await import("@/server/acces");

  const suffixe = randomBytes(4).toString("hex");
  const ids: Record<"admin" | "orga" | "ami" | "dehors" | "desactive", string> = {} as never;
  const jetons: Record<string, string> = {};
  let editionId = "";

  async function creerCompte(nom: keyof typeof ids, options: { adminSite?: boolean; desactive?: boolean } = {}) {
    const [ligne] = await db()
      .insert(schema.compte)
      .values({
        identifiant: `t-${nom}-${suffixe}`,
        nomAffiche: nom,
        adminSite: options.adminSite ?? false,
        desactiveLe: options.desactive ? new Date() : null,
      })
      .returning({ id: schema.compte.id });
    ids[nom] = ligne.id;
    const jeton = randomBytes(32).toString("base64url");
    jetons[nom] = jeton;
    await db().insert(schema.session).values({
      id: empreinteJeton(jeton),
      compteId: ligne.id,
      expireLe: new Date(Date.now() + 3600_000),
    });
  }

  beforeAll(async () => {
    const communaute = await idCommunaute();
    await creerCompte("admin", { adminSite: true });
    await creerCompte("orga");
    await creerCompte("ami");
    await creerCompte("dehors");
    await creerCompte("desactive", { desactive: true });
    await db().insert(schema.membre).values([
      { groupeId: communaute, compteId: ids.orga, role: "organisateur" },
      { groupeId: communaute, compteId: ids.ami, role: "membre" },
      { groupeId: communaute, compteId: ids.desactive, role: "membre" },
    ]);
    const [e] = await db()
      .insert(schema.edition)
      .values({ groupeId: communaute, nom: "Test", numero: 1000 + Math.floor(Math.random() * 1e6), annee: 2026, phase: "propositions" })
      .returning({ id: schema.edition.id });
    editionId = e.id;
  });

  afterAll(async () => {
    await db().delete(schema.edition).where(inArray(schema.edition.id, [editionId]));
    await db().delete(schema.compte).where(inArray(schema.compte.id, Object.values(ids)));
    await fermerBase();
  });

  const session = async (nom?: keyof typeof ids) => {
    jetonCookie = nom ? jetons[nom] : undefined;
    return acces.enResultat(() => acces.exigerSession());
  };

  it("la base répond", async () => {
    expect(await baseRepond()).toBe(true);
  });

  it("la communauté est unique", async () => {
    const { assurerCommunaute } = await import("../../../db/communaute");
    expect(await assurerCommunaute(db())).toBe(await idCommunaute());
  });

  it("reconnaît une session valide, refuse l'absence de session et un jeton inconnu", async () => {
    const r = await session("ami");
    expect(r.ok && r.donnees.id).toBe(ids.ami);
    const sans = await session();
    expect(!sans.ok && sans.erreur).toBe("NON_CONNECTE");
    expect(await compteDepuisJeton("x".repeat(43))).toBeNull();
  });

  it("refuse une session expirée", async () => {
    const jeton = randomBytes(32).toString("base64url");
    await db().insert(schema.session).values({ id: empreinteJeton(jeton), compteId: ids.ami, expireLe: new Date(Date.now() - 1000) });
    expect(await compteDepuisJeton(jeton)).toBeNull();
  });

  it("refuse un compte désactivé", async () => {
    const r = await session("desactive");
    expect(!r.ok && r.erreur).toBe("COMPTE_DESACTIVE");
  });

  it("ne garde que l'empreinte du jeton", async () => {
    const lignes = await db().select({ id: schema.session.id }).from(schema.session);
    expect(lignes.some((l) => l.id === jetons.ami)).toBe(false);
  });

  it("membre : oui pour un membre, non pour un compte hors de la communauté", async () => {
    const compte = async (nom: keyof typeof ids) => (await compteDepuisJeton(jetons[nom]))!;
    expect(await acces.exigerMembre(await compte("ami"))).toBe("membre");
    const r = await acces.enResultat(async () => acces.exigerMembre(await compte("dehors")));
    expect(!r.ok && r.erreur).toBe("INTERDIT");
  });

  it("organisateur : l'organisateur et l'administrateur passent, pas un simple membre", async () => {
    const compte = async (nom: keyof typeof ids) => (await compteDepuisJeton(jetons[nom]))!;
    expect((await acces.enResultat(async () => acces.exigerOrganisateur(await compte("orga")))).ok).toBe(true);
    expect((await acces.enResultat(async () => acces.exigerOrganisateur(await compte("admin")))).ok).toBe(true);
    const r = await acces.enResultat(async () => acces.exigerOrganisateur(await compte("ami")));
    expect(!r.ok && r.erreur).toBe("INTERDIT");
  });

  it("administrateur du site : seul l'admin passe", async () => {
    const compte = async (nom: keyof typeof ids) => (await compteDepuisJeton(jetons[nom]))!;
    expect(acces.exigerAdminSite(await compte("admin")).id).toBe(ids.admin);
    expect(() => acces.exigerAdminSite(null as never)).toThrow();
    const orga = await compte("orga");
    expect(() => acces.exigerAdminSite(orga)).toThrow(acces.ErreurAcces);
  });

  it("phase : accepte la bonne étape, refuse les autres et une édition inconnue", async () => {
    expect(await acces.exigerPhase(editionId, ["propositions"])).toBe("propositions");
    const r = await acces.enResultat(() => acces.exigerPhase(editionId, ["vote"]));
    expect(!r.ok && r.erreur).toBe("MAUVAISE_PHASE");
    const inconnue = await acces.enResultat(() => acces.exigerPhase("00000000-0000-4000-8000-000000000000", ["vote"]));
    expect(!inconnue.ok && inconnue.erreur).toBe("INTROUVABLE");
  });

  it("la base refuse un identifiant mal formé et une seconde communauté", async () => {
    await expect(db().insert(schema.compte).values({ identifiant: "Pas Bon", nomAffiche: "x" })).rejects.toThrow();
    await expect(db().insert(schema.groupe).values({ nom: "Autre", communaute: true })).rejects.toThrow();
  });
});
