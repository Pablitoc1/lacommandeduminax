/**
 * Les prénoms de la bande ne sont jamais dans le dépôt (décision du PO du 17/12 : aucun nom sur git).
 * Le dépôt ne connaît que les rôles des figurines (`bande.json` : nain, gobelin…). Sur le serveur, la variable
 * BANDE_PRENOMS relie chaque rôle à ses prénoms : « nain=Prénom;gobelin=Prénom;randonneur=Prénom/Surnom ».
 * Le premier prénom est affiché, les suivants servent seulement à reconnaître un pseudo.
 * Sans la variable (tests, copie locale), le nom affiché est celui du rôle (« Gobelin »).
 */
import bande from "../components/site/bande.json";

/** Rôle de la figurine → prénoms (le premier est affiché). */
export type Prenoms = Record<string, string[]>;

const ROLES: readonly string[] = bande.ids;

export const nomRole = (id: string) => id.charAt(0).toUpperCase() + id.slice(1);

/** « Élodie » → « elodie » : pour comparer un pseudo à un prénom. */
export const sansAccents = (t: string) =>
  t
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z]/g, "");

export function lirePrenoms(texte: string | undefined): Prenoms {
  const p: Prenoms = {};
  for (const morceau of (texte ?? "").split(/[;,]/)) {
    const [role, noms] = morceau.split("=").map((x) => x?.trim() ?? "");
    if (!role || !noms || !ROLES.includes(role)) continue;
    const liste = noms.split("/").map((n) => n.trim()).filter(Boolean);
    if (liste.length) p[role] = liste;
  }
  return p;
}

/** Le nom affiché d'une figurine : son prénom, sinon le nom de son rôle. */
export const prenomDe = (p: Prenoms, role: string) => p[role]?.[0] ?? nomRole(role);

/** Rôle → nom affiché, pour toutes les figurines (envoyé aux écrans qui en ont besoin). */
export const nomsFigurines = (p: Prenoms): Record<string, string> => Object.fromEntries(ROLES.map((r) => [r, prenomDe(p, r)]));

/** La figurine d'un pseudo ou d'un nom affiché (premier mot) : son rôle, ou un de ses prénoms. */
export function figurineDuNom(p: Prenoms, nom: string | null | undefined): string | null {
  const n = sansAccents((nom ?? "").trim().split(/\s/)[0] ?? "");
  if (!n) return null;
  if (ROLES.includes(n)) return n;
  return ROLES.find((r) => p[r]?.some((x) => sansAccents(x) === n)) ?? null;
}

/**
 * Une figurine enregistrée en base : les anciennes portaient le prénom en minuscules (avant le 17/12).
 * Renvoie le rôle actuel, ou null si elle n'existe plus.
 */
export function figurineActuelle(p: Prenoms, id: string | null | undefined): string | null {
  if (!id) return null;
  if (ROLES.includes(id)) return id;
  return ROLES.find((r) => p[r]?.some((x) => sansAccents(x) === id)) ?? null;
}

/** Un texte de l'archive qui cite la bande : « {gobelin} » devient le prénom (« de {ours} » devient « d'… » devant une voyelle). */
export function avecPrenoms(p: Prenoms, texte: string): string {
  return texte.replace(/\b(de |De )?\{([a-z]+)\}/g, (tout, de: string | undefined, role: string) => {
    if (!ROLES.includes(role)) return tout;
    const nom = prenomDe(p, role);
    if (!de) return nom;
    return /^[aeiouyhàâéèêëîïôöùûü]/i.test(nom) ? `${de[0]}'${nom}` : `${de}${nom}`;
  });
}
