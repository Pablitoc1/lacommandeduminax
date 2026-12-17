/**
 * Parcours des passkeys sur une vraie base. La vérification cryptographique est celle de
 * SimpleWebAuthn (testée par la bibliothèque) : ici on la simule pour tester notre logique
 * (défi à usage unique, création du compte, compteur, compte désactivé).
 */
import { randomBytes } from "node:crypto";
import { afterAll, describe, expect, it, vi } from "vitest";
import { avecBase } from "./outils-base";

vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined }), headers: async () => new Headers() }));

const verifs = vi.hoisted(() => ({ ok: true, credentialId: "" }));
vi.mock("@simplewebauthn/server", async (original) => {
  const vrai = await original<typeof import("@simplewebauthn/server")>();
  return {
    ...vrai,
    verifyRegistrationResponse: async () =>
      verifs.ok
        ? { verified: true, registrationInfo: { credential: { id: verifs.credentialId, publicKey: new Uint8Array([1, 2, 3]), counter: 0, transports: ["internal"] } } }
        : { verified: false },
    verifyAuthenticationResponse: async () =>
      verifs.ok ? { verified: true, authenticationInfo: { newCounter: 7 } } : { verified: false },
  };
});

describe.skipIf(!avecBase)("passkeys (base réelle)", async () => {
  const { eq, like } = await import("drizzle-orm");
  const schema = await import("../../../db/schema");
  const { db, fermerBase } = await import("@/server/db");
  const { viderLimiteur } = await import("@/server/auth/limiteur");
  const p = await import("@/server/auth/passkeys");
  const s = randomBytes(3).toString("hex");

  afterAll(async () => {
    await db().delete(schema.compte).where(like(schema.compte.identifiant, `%${s}`));
    await fermerBase();
  });

  it("inscrit avec une passkey : défi à usage unique, compte créé sans mot de passe", async () => {
    viderLimiteur();
    const debut = await p.debutInscription(`Pk${s}`, `ip-${s}`);
    if (!debut.ok) throw new Error(debut.message);
    expect(debut.donnees.options.rp.id).toBe("localhost");
    expect(debut.donnees.options.authenticatorSelection?.userVerification).toBe("required");
    verifs.credentialId = `cred-${s}`;
    const fin = await p.finInscription(debut.donnees.defiId, { id: verifs.credentialId } as never);
    if (!fin.ok) throw new Error(fin.message);
    const [c] = await db().select().from(schema.compte).where(eq(schema.compte.id, fin.donnees.compteId));
    expect(c.identifiant).toBe(`pk${s}`);
    expect(c.motDePasseHash).toBeNull();
    const rejoue = await p.finInscription(debut.donnees.defiId, { id: verifs.credentialId } as never);
    expect(!rejoue.ok && rejoue.erreur).toBe("LIEN_EXPIRE");
  });

  it("connecte avec la passkey et met à jour le compteur ; refuse une clé inconnue", async () => {
    const debut = await p.debutConnexion();
    if (!debut.ok) throw new Error();
    const fin = await p.finConnexion(debut.donnees.defiId, { id: `cred-${s}` } as never);
    expect(fin.ok).toBe(true);
    const [cle] = await db().select().from(schema.passkey).where(eq(schema.passkey.id, `cred-${s}`));
    expect(cle.compteur).toBe(7);
    const autre = await p.debutConnexion();
    if (!autre.ok) throw new Error();
    expect((await p.finConnexion(autre.donnees.defiId, { id: "inconnue" } as never)).ok).toBe(false);
  });

  it("refuse une vérification ratée, un défi d'un autre type et un compte désactivé", async () => {
    verifs.ok = false;
    const debut = await p.debutConnexion();
    if (!debut.ok) throw new Error();
    expect((await p.finConnexion(debut.donnees.defiId, { id: `cred-${s}` } as never)).ok).toBe(false);
    verifs.ok = true;
    const mauvaisType = await p.debutConnexion();
    if (!mauvaisType.ok) throw new Error();
    expect((await p.finInscription(mauvaisType.donnees.defiId, { id: "x" } as never)).ok).toBe(false);
    await db().update(schema.compte).set({ desactiveLe: new Date() }).where(eq(schema.compte.identifiant, `pk${s}`));
    const d = await p.debutConnexion();
    if (!d.ok) throw new Error();
    const r = await p.finConnexion(d.donnees.defiId, { id: `cred-${s}` } as never);
    expect(!r.ok && r.erreur).toBe("COMPTE_DESACTIVE");
  });

  it("ne crée aucun compte si la passkey est déjà enregistrée", async () => {
    const debut = await p.debutInscription(`Double${s}`, `ip2-${s}`);
    if (!debut.ok) throw new Error(debut.message);
    verifs.credentialId = `cred-${s}`; // même clé que le premier compte
    const fin = await p.finInscription(debut.donnees.defiId, { id: verifs.credentialId } as never);
    expect(!fin.ok && fin.erreur).toBe("INVALIDE");
    const lignes = await db().select().from(schema.compte).where(eq(schema.compte.identifiant, `double${s}`));
    expect(lignes).toHaveLength(0);
  });

  it("refuse un défi expiré", async () => {
    const d = await p.debutConnexion();
    if (!d.ok) throw new Error();
    await db().update(schema.defiPasskey).set({ expireLe: new Date(Date.now() - 1) }).where(eq(schema.defiPasskey.id, d.donnees.defiId));
    const r = await p.finConnexion(d.donnees.defiId, { id: `cred-${s}` } as never);
    expect(!r.ok && r.erreur).toBe("LIEN_EXPIRE");
  });
});
