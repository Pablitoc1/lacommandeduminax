import "server-only";
import { hash, verify } from "@node-rs/argon2";

/** argon2id, réglages recommandés par l'OWASP (19 Mio, 2 passes, 1 fil). */
const REGLAGES = { memoryCost: 19456, timeCost: 2, parallelism: 1, outputLen: 32 } as const;

/**
 * File d'attente commune : au plus 2 calculs argon2 à la fois (le serveur a 2 cœurs).
 * Le site reste fluide même si quelqu'un envoie beaucoup de mots de passe d'un coup.
 */
const MAX_CALCULS = 2;
let enCours = 0;
const enAttente: (() => void)[] = [];

async function avecPlace<T>(calcul: () => Promise<T>): Promise<T> {
  if (enCours >= MAX_CALCULS) await new Promise<void>((libre) => enAttente.push(libre));
  enCours += 1;
  try {
    return await calcul();
  } finally {
    enCours -= 1;
    enAttente.shift()?.();
  }
}

/** Empreinte factice : vérifiée quand le compte n'existe pas, pour que la réponse prenne le même temps. */
let empreinteFactice: Promise<string> | null = null;

export function hacherMotDePasse(motDePasse: string): Promise<string> {
  return avecPlace(() => hash(motDePasse, REGLAGES));
}

export async function verifierMotDePasse(empreinte: string | null | undefined, motDePasse: string): Promise<boolean> {
  if (!empreinte) {
    empreinteFactice ??= hacherMotDePasse("mot-de-passe-factice");
    const factice = await empreinteFactice;
    await avecPlace(() => verify(factice, motDePasse).catch(() => false));
    return false;
  }
  return avecPlace(() => verify(empreinte, motDePasse).catch(() => false));
}

const TROP_COURANTS = new Set([
  "12345678", "123456789", "1234567890", "87654321", "password", "motdepasse", "azertyuiop", "qwertyuiop",
  "azerty123", "password1", "iloveyou", "football", "abcdefgh", "11111111", "00000000", "soleil123",
]);

/** Refuse un mot de passe trop simple : très courant, une seule touche répétée, ou égal au pseudo. */
export function motDePasseTropSimple(motDePasse: string, identifiant: string): boolean {
  const m = motDePasse.toLowerCase();
  return TROP_COURANTS.has(m) || /^(.)\1+$/.test(m) || m.replace(/[^a-z0-9]/g, "") === identifiant.replace(/[^a-z0-9]/g, "");
}
