import "server-only";
import { createCipheriv, createDecipheriv, createHmac, hkdfSync, randomBytes, timingSafeEqual } from "node:crypto";

/**
 * Chiffrement des votes et réponses secrètes (node:crypto, aucune bibliothèque en plus).
 * La clé maîtresse CLE_REPONSES vient de l'environnement, jamais de la base ni des sauvegardes.
 * Chaque édition a ses propres clés, dérivées par HKDF : une pour ranger les lignes (HMAC),
 * une pour chiffrer le contenu (AES-256-GCM).
 */
export type ClesEdition = { rangement: Buffer; contenu: Buffer; empreinte: string };

function cleMaitresse(): Buffer {
  const brute = process.env.CLE_REPONSES;
  if (!brute || brute.length < 32) throw new Error("CLE_REPONSES manquante ou trop courte (32 caractères au moins).");
  return Buffer.from(brute, "utf8");
}

const deriver = (maitre: Buffer, editionId: string, usage: string) =>
  Buffer.from(hkdfSync("sha256", maitre, Buffer.from(editionId), `minax:${usage}`, 32));

export function clesEdition(editionId: string): ClesEdition {
  const maitre = cleMaitresse();
  const rangement = deriver(maitre, editionId, "rangement");
  return {
    rangement,
    contenu: deriver(maitre, editionId, "contenu"),
    // Empreinte de contrôle gardée en base : détecte une clé changée en cours d'édition.
    empreinte: createHmac("sha256", deriver(maitre, editionId, "controle")).update("controle").digest("hex"),
  };
}

export function empreintesEgales(a: string, b: string): boolean {
  const x = Buffer.from(a, "hex");
  const y = Buffer.from(b, "hex");
  return x.length === y.length && timingSafeEqual(x, y);
}

/** Code de rangement d'une réponse secrète : ne dit rien de la personne sans la clé. */
export function cleRangement(cles: ClesEdition, compteId: string, questionId: string): string {
  return createHmac("sha256", cles.rangement).update(`${compteId}:${questionId}`).digest("base64url");
}

/** Chiffre un contenu ; le code de rangement est lié au chiffré (on ne peut pas échanger deux lignes). */
export function chiffrer(cles: ClesEdition, cle: string, contenu: unknown): Uint8Array<ArrayBuffer> {
  const iv = randomBytes(12);
  const chiffreur = createCipheriv("aes-256-gcm", cles.contenu, iv);
  chiffreur.setAAD(Buffer.from(cle));
  const corps = Buffer.concat([chiffreur.update(JSON.stringify(contenu), "utf8"), chiffreur.final()]);
  return new Uint8Array(Buffer.concat([iv, chiffreur.getAuthTag(), corps]));
}

export function dechiffrer<T>(cles: ClesEdition, cle: string, donnees: Uint8Array): T {
  const tampon = Buffer.from(donnees);
  const dechiffreur = createDecipheriv("aes-256-gcm", cles.contenu, tampon.subarray(0, 12));
  dechiffreur.setAAD(Buffer.from(cle));
  dechiffreur.setAuthTag(tampon.subarray(12, 28));
  return JSON.parse(Buffer.concat([dechiffreur.update(tampon.subarray(28)), dechiffreur.final()]).toString("utf8")) as T;
}
