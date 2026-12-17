import "server-only";
import { randomUUID } from "node:crypto";
import {
  generateAuthenticationOptions,
  generateRegistrationOptions,
  verifyAuthenticationResponse,
  verifyRegistrationResponse,
} from "@simplewebauthn/server";
import { and, eq, gt, lt } from "drizzle-orm";
import type {
  DebutConnexionPasskeyDTO,
  DebutInscriptionPasskeyDTO,
  Id,
  ReponseConnexionPasskey,
  ReponseInscriptionPasskey,
  Resultat,
} from "@/lib/types";
import { compte, defiPasskey, passkey } from "../../../db/schema";
import { db } from "../db";
import { echec, ok } from "../resultat";
import { creerCompte, identifiantLibre, preparerInscription } from "./comptes";
import { identifiantDepuisPseudo } from "./identifiant";
import { configurationSite } from "./requete";

/**
 * Passkeys (Face ID, Touch ID, empreinte) avec SimpleWebAuthn, sans aucun service externe.
 * Chaque cérémonie a un défi en base, valable 5 minutes et utilisable une seule fois.
 * La vérification de l'utilisateur (visage, empreinte, code) est exigée.
 */
const NOM_SITE = "La Commande du Minax";
const DUREE_DEFI_MS = 5 * 60_000;
const VERIFICATION = "required" as const;

type Objet = "inscription" | "connexion" | "ajout";

async function enregistrerDefi(
  objet: Objet,
  defi: string,
  extra: { compteId?: string; donnees?: { pseudo: string; compteId: string } } = {},
): Promise<string> {
  const base = db();
  await base.delete(defiPasskey).where(lt(defiPasskey.expireLe, new Date())); // ménage des défis expirés
  const [ligne] = await base
    .insert(defiPasskey)
    .values({ defi, objet, compteId: extra.compteId ?? null, donnees: extra.donnees ?? null, expireLe: new Date(Date.now() + DUREE_DEFI_MS) })
    .returning({ id: defiPasskey.id });
  return ligne.id;
}

/** Retire le défi de la base (usage unique) et le renvoie s'il est valable. */
async function consommerDefi(defiId: string, objet: Objet) {
  if (!/^[0-9a-f-]{36}$/.test(defiId)) return null;
  const [ligne] = await db()
    .delete(defiPasskey)
    .where(and(eq(defiPasskey.id, defiId), eq(defiPasskey.objet, objet), gt(defiPasskey.expireLe, new Date())))
    .returning();
  return ligne ?? null;
}

const uuidEnOctets = (id: string) => Uint8Array.from(Buffer.from(id.replace(/-/g, ""), "hex"));

// --- Inscription -------------------------------------------------------------------

export async function debutInscription(pseudo: string, ip: string): Promise<Resultat<DebutInscriptionPasskeyDTO>> {
  const prep = preparerInscription(pseudo, ip);
  if (!prep.ok) return prep;
  if (!(await identifiantLibre(prep.donnees.identifiant))) {
    return echec("IDENTIFIANT_PRIS", "Ce pseudo est déjà pris.", { pseudo: "Déjà pris." });
  }
  const { rpId } = configurationSite();
  const compteId = randomUUID();
  const options = await generateRegistrationOptions({
    rpName: NOM_SITE,
    rpID: rpId,
    userName: prep.donnees.identifiant,
    userDisplayName: prep.donnees.nomAffiche,
    userID: uuidEnOctets(compteId),
    attestationType: "none",
    authenticatorSelection: { residentKey: "required", userVerification: VERIFICATION },
  });
  const defiId = await enregistrerDefi("inscription", options.challenge, {
    donnees: { pseudo: prep.donnees.nomAffiche, compteId },
  });
  return ok({ defiId, options });
}

/** `nom` : l'appareil, proposé par le navigateur (« iPhone », « Mac »), pour s'y retrouver dans le profil. */
export async function finInscription(defiId: string, reponse: ReponseInscriptionPasskey, nom?: string): Promise<Resultat<{ compteId: Id }>> {
  const defi = await consommerDefi(defiId, "inscription");
  if (!defi?.donnees) return echec("LIEN_EXPIRE", "Trop tard : recommence l'inscription.");
  const { origine, rpId } = configurationSite();
  const verif = await verifyRegistrationResponse({
    response: reponse,
    expectedChallenge: defi.defi,
    expectedOrigin: origine,
    expectedRPID: rpId,
    requireUserVerification: true,
  }).catch(() => null);
  if (!verif?.verified) return echec("INVALIDE", "La passkey n'a pas pu être vérifiée.");

  const prep = preparerInscriptionSansLimite(defi.donnees.pseudo);
  const credential = verif.registrationInfo.credential;
  try {
    // Compte et passkey ensemble : si la passkey est refusée, aucun compte n'est créé.
    return await creerCompte({ id: defi.donnees.compteId, ...prep }, (tx, compteId) =>
      enregistrerPasskey(compteId, credential, nom?.trim() || "Passkey", tx),
    );
  } catch {
    return echec("INVALIDE", "Cette passkey est déjà enregistrée.");
  }
}

/** Le pseudo a déjà été vérifié (et compté dans la limite) au début de l'inscription. */
function preparerInscriptionSansLimite(pseudo: string) {
  return { identifiant: identifiantDepuisPseudo(pseudo), nomAffiche: pseudo };
}

async function enregistrerPasskey(
  compteId: Id,
  credential: { id: string; publicKey: Uint8Array; counter: number; transports?: string[] },
  nom: string,
  base: Pick<ReturnType<typeof db>, "insert"> = db(),
) {
  await base
    .insert(passkey)
    .values({
      id: credential.id,
      compteId,
      clePublique: new Uint8Array(credential.publicKey),
      compteur: credential.counter,
      transports: credential.transports ?? null,
      nom: nom.slice(0, 40) || "Passkey",
    });
}

// --- Connexion ---------------------------------------------------------------------

export async function debutConnexion(): Promise<Resultat<DebutConnexionPasskeyDTO>> {
  const { rpId } = configurationSite();
  // Sans liste de clés : le téléphone propose lui-même les passkeys de ce site.
  const options = await generateAuthenticationOptions({ rpID: rpId, userVerification: VERIFICATION });
  const defiId = await enregistrerDefi("connexion", options.challenge);
  return ok({ defiId, options });
}

export async function finConnexion(defiId: string, reponse: ReponseConnexionPasskey): Promise<Resultat<{ compteId: Id }>> {
  const defi = await consommerDefi(defiId, "connexion");
  if (!defi) return echec("LIEN_EXPIRE", "Trop tard : recommence la connexion.");
  const refus = echec<{ compteId: Id }>("INVALIDE", "Cette passkey n'est pas reconnue.");
  if (typeof reponse?.id !== "string" || reponse.id.length > 1024) return refus;
  const [cle] = await db()
    .select({
      id: passkey.id,
      compteId: passkey.compteId,
      clePublique: passkey.clePublique,
      compteur: passkey.compteur,
      transports: passkey.transports,
      desactiveLe: compte.desactiveLe,
    })
    .from(passkey)
    .innerJoin(compte, eq(compte.id, passkey.compteId))
    .where(eq(passkey.id, reponse.id));
  if (!cle) return refus;
  const { origine, rpId } = configurationSite();
  const verif = await verifyAuthenticationResponse({
    response: reponse,
    expectedChallenge: defi.defi,
    expectedOrigin: origine,
    expectedRPID: rpId,
    credential: { id: cle.id, publicKey: cle.clePublique, counter: cle.compteur, transports: cle.transports ?? undefined },
    requireUserVerification: true,
  }).catch(() => null);
  if (!verif?.verified) return refus;
  if (cle.desactiveLe) return echec("COMPTE_DESACTIVE", "Ce compte est désactivé.");
  await db()
    .update(passkey)
    .set({ compteur: verif.authenticationInfo.newCounter, utiliseeLe: new Date() })
    .where(eq(passkey.id, cle.id));
  return ok({ compteId: cle.compteId });
}

// --- Ajout (compte connecté) -------------------------------------------------------

export async function debutAjout(compteId: Id): Promise<Resultat<DebutInscriptionPasskeyDTO>> {
  const [c] = await db().select({ identifiant: compte.identifiant, nomAffiche: compte.nomAffiche }).from(compte).where(eq(compte.id, compteId));
  if (!c) return echec("INTROUVABLE", "Compte introuvable.");
  const existantes = await db().select({ id: passkey.id, transports: passkey.transports }).from(passkey).where(eq(passkey.compteId, compteId));
  const options = await generateRegistrationOptions({
    rpName: NOM_SITE,
    rpID: configurationSite().rpId,
    userName: c.identifiant,
    userDisplayName: c.nomAffiche,
    userID: uuidEnOctets(compteId),
    attestationType: "none",
    excludeCredentials: existantes.map((k) => ({ id: k.id, transports: k.transports ?? undefined })),
    authenticatorSelection: { residentKey: "required", userVerification: VERIFICATION },
  });
  const defiId = await enregistrerDefi("ajout", options.challenge, { compteId });
  return ok({ defiId, options });
}

export async function finAjout(
  compteId: Id,
  defiId: string,
  reponse: ReponseInscriptionPasskey,
  nom: string | undefined,
): Promise<Resultat<{ id: string; nom: string }>> {
  const defi = await consommerDefi(defiId, "ajout");
  if (!defi || defi.compteId !== compteId) return echec("LIEN_EXPIRE", "Trop tard : recommence.");
  const { origine, rpId } = configurationSite();
  const verif = await verifyRegistrationResponse({
    response: reponse,
    expectedChallenge: defi.defi,
    expectedOrigin: origine,
    expectedRPID: rpId,
    requireUserVerification: true,
  }).catch(() => null);
  if (!verif?.verified) return echec("INVALIDE", "La passkey n'a pas pu être vérifiée.");
  const libelle = nom?.trim() || "Passkey";
  try {
    await enregistrerPasskey(compteId, verif.registrationInfo.credential, libelle);
  } catch {
    return echec("INVALIDE", "Cette passkey est déjà enregistrée.");
  }
  return ok({ id: verif.registrationInfo.credential.id, nom: libelle.slice(0, 40) });
}
