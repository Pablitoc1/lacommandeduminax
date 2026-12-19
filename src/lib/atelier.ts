/**
 * L'apparence d'une figurine personnalisée (l'atelier, maquette validée par le PO le 18/12 : docs/design/atelier/).
 * Des listes fermées : le serveur refuse tout ce qui n'est pas ici. Les couleurs sont nommées (le moteur reçoit leurs valeurs),
 * pour qu'on puisse en ajouter sans toucher aux figurines déjà enregistrées.
 * Partagé par le navigateur (l'atelier, le dessin) et le serveur (la vérification).
 */
import { z } from "zod";

/** Une couleur de pot : son nom affiché et sa valeur pour le moteur (lumière linéaire, comme les fichiers .glsl). */
export type Pot = { id: string; nom: string; c: readonly [number, number, number] };
const pot = (id: string, nom: string, c: [number, number, number]): Pot => ({ id, nom, c });

/** Le gris de la figurine neutre, encore à peindre : point de départ, jamais proposé dans les pots. */
export const NEUTRE = "neutre";

export const PEAUX: readonly Pot[] = [
  pot("tres-claire", "Très claire", [0.8, 0.55, 0.41]),
  pot("claire", "Claire", [0.72, 0.43, 0.28]),
  pot("mate", "Mate", [0.64, 0.36, 0.21]),
  pot("halee", "Hâlée", [0.54, 0.27, 0.135]),
  pot("brune", "Brune", [0.4, 0.19, 0.095]),
  pot("foncee", "Foncée", [0.26, 0.11, 0.055]),
  pot("tres-foncee", "Très foncée", [0.155, 0.062, 0.032]),
  pot("ebene", "Ébène", [0.085, 0.035, 0.02]),
];
export const POILS: readonly Pot[] = [
  pot("noir", "Noir", [0.012, 0.01, 0.01]),
  pot("brun", "Brun", [0.035, 0.018, 0.011]),
  pot("chatain", "Châtain", [0.12, 0.055, 0.028]),
  pot("blond", "Blond", [0.52, 0.34, 0.14]),
  pot("roux", "Roux", [0.45, 0.12, 0.03]),
  pot("gris", "Gris", [0.34, 0.34, 0.35]),
  pot("blanc", "Blanc", [0.78, 0.77, 0.74]),
  pot("rose", "Rose", [0.7, 0.18, 0.34]),
  pot("bleu", "Bleu", [0.05, 0.14, 0.48]),
];
export const TISSUS: readonly Pot[] = [
  pot("rouge", "Rouge", [0.68, 0.05, 0.035]),
  pot("orange", "Orange", [0.8, 0.25, 0.03]),
  pot("jaune", "Jaune", [0.85, 0.6, 0.06]),
  pot("vert-sapin", "Vert sapin", [0.04, 0.16, 0.07]),
  pot("vert-pomme", "Vert pomme", [0.2, 0.48, 0.1]),
  pot("bleu", "Bleu", [0.06, 0.2, 0.55]),
  pot("marine", "Marine", [0.02, 0.035, 0.085]),
  pot("violet", "Violet", [0.18, 0.06, 0.34]),
  pot("rose", "Rose", [0.8, 0.3, 0.42]),
  pot("beige", "Beige", [0.55, 0.42, 0.27]),
  pot("marron", "Marron", [0.13, 0.05, 0.025]),
  pot("blanc", "Blanc", [0.82, 0.8, 0.76]),
  pot("gris", "Gris", [0.3, 0.31, 0.32]),
  pot("noir", "Noir", [0.02, 0.022, 0.025]),
];

/** Les formes : l'ordre compte, le moteur reçoit le rang (0 = aucune). */
export const FORMES = {
  taille: ["petit", "moyen", "grand"],
  carrure: ["mince", "normale", "costaud"],
  corps: ["droit", "courbes"],
  cheveux: ["aucun", "ras", "courts", "boucles", "longs", "chignon", "queue", "couettes", "carre", "frange"],
  barbe: ["aucune", "moustache", "courte", "longue"],
  lunettes: ["aucune", "rondes", "carrees", "soleil"],
  sourcils: ["epais", "fins"],
  cils: ["sans", "avec"],
  levres: ["naturelles", "rose", "rouge", "prune"],
  coiffe: ["rien", "casquette", "bonnet", "bandeau", "noeud"],
  cou: ["rien", "chaine", "echarpe"],
  oreilles: ["rien", "anneaux", "perles"],
  haut: ["tshirt", "capuche", "robe"],
  bas: ["pantalon", "jupe", "short"],
} as const;
export type Forme = keyof typeof FORMES;

/** Les noms affichés sous chaque forme. */
export const NOMS_FORMES: Record<Forme, readonly string[]> = {
  taille: ["Petit", "Moyen", "Grand"],
  carrure: ["Mince", "Normale", "Costaud"],
  corps: ["Droit", "Courbes"],
  cheveux: ["Aucun", "Ras", "Courts", "Bouclés", "Longs", "Chignon", "Queue de cheval", "Couettes", "Carré", "Frange"],
  barbe: ["Aucune", "Moustache", "Courte", "Longue"],
  lunettes: ["Aucune", "Rondes", "Carrées", "Soleil"],
  sourcils: ["Épais", "Fins"],
  cils: ["Sans", "Avec"],
  levres: ["Naturelles", "Rose", "Rouge", "Prune"],
  coiffe: ["Rien", "Casquette", "Bonnet", "Bandeau", "Nœud"],
  cou: ["Rien", "Chaîne", "Écharpe"],
  oreilles: ["Rien", "Anneaux", "Perles"],
  haut: ["T-shirt", "Sweat à capuche", "Robe"],
  bas: ["Pantalon", "Jupe", "Short"],
};

/** Les couleurs, et la liste de pots de chacune. */
export const COULEURS = {
  peau: PEAUX,
  couleurCheveux: POILS,
  couleurBarbe: POILS,
  couleurCoiffe: TISSUS,
  couleurCou: TISSUS,
  couleurHaut: TISSUS,
  couleurBas: TISSUS,
  couleurBaskets: TISSUS,
} as const;
export type Couleur = keyof typeof COULEURS;

export type Apparence = { [K in Forme]: (typeof FORMES)[K][number] } & { [K in Couleur]: string };

/** La figurine neutre, encore à peindre : le départ de l'atelier pour qui n'a jamais créé la sienne. */
export const APPARENCE_NEUTRE: Apparence = {
  taille: "moyen",
  carrure: "normale",
  corps: "droit",
  cheveux: "courts",
  barbe: "aucune",
  lunettes: "aucune",
  sourcils: "epais",
  cils: "sans",
  levres: "naturelles",
  coiffe: "rien",
  cou: "rien",
  oreilles: "rien",
  haut: "tshirt",
  bas: "pantalon",
  peau: NEUTRE,
  couleurCheveux: NEUTRE,
  couleurBarbe: NEUTRE,
  couleurCoiffe: NEUTRE,
  couleurCou: "rouge",
  couleurHaut: NEUTRE,
  couleurBas: NEUTRE,
  couleurBaskets: NEUTRE,
};

const formes = Object.fromEntries(Object.entries(FORMES).map(([k, v]) => [k, z.enum(v as unknown as [string, ...string[]])]));
const couleurs = Object.fromEntries(
  Object.entries(COULEURS).map(([k, pots]) => [k, z.string().refine((id) => id === NEUTRE || pots.some((p) => p.id === id))]),
);
/** Les choix ajoutés le 19/12 (figurines féminines) : une figurine enregistrée avant les reçoit à leur valeur de départ. */
const AJOUTS_19_12 = { corps: "droit", sourcils: "epais", cils: "sans", levres: "naturelles", oreilles: "rien", bas: "pantalon" } as const;
/** Ce que le serveur accepte : toutes les clés, rien d'autre, chaque valeur dans sa liste. */
export const schemaApparence = z.preprocess(
  (v) => (v && typeof v === "object" && !Array.isArray(v) ? { ...AJOUTS_19_12, ...v } : v),
  z.object({ ...formes, ...couleurs }).strict(),
) as unknown as z.ZodType<Apparence>;

/** Un objet dans un ordre fixe : deux apparences identiques s'écrivent pareil (pour l'empreinte). */
export function canonique(a: Apparence): string {
  return JSON.stringify([...Object.keys(FORMES), ...Object.keys(COULEURS)].map((k) => a[k as keyof Apparence]));
}

/** Empreinte courte d'une apparence (FNV-1a, 32 bits) : elle change l'adresse du portrait quand la figurine change. */
export function empreinte(a: Apparence): string {
  let h = 0x811c9dc5;
  for (const ch of canonique(a)) {
    h ^= ch.charCodeAt(0);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, "0");
}

// --- Pour le moteur -------------------------------------------------------------------------------

/** Les gris de la figurine neutre (docs/design/comptoir/figurines/base.glsl). */
const GRIS: Record<Couleur, readonly [number, number, number]> = {
  peau: [0.5, 0.5, 0.49],
  couleurCheveux: [0.13, 0.13, 0.135],
  couleurBarbe: [0.13, 0.13, 0.135],
  couleurCoiffe: [0.3, 0.31, 0.32],
  couleurCou: [0.3, 0.31, 0.32],
  couleurHaut: [0.3, 0.31, 0.32],
  couleurBas: [0.1, 0.105, 0.11],
  couleurBaskets: [0.8, 0.8, 0.78],
};
export function couleurDe(cle: Couleur, id: string): readonly [number, number, number] {
  return COULEURS[cle].find((p) => p.id === id)?.c ?? GRIS[cle];
}
const VALEURS_TAILLE = [0.86, 1, 1.1];
const VALEURS_CARRURE = [0.85, 1, 1.3];
const rang = <K extends Forme>(k: K, a: Apparence) => Math.max(0, (FORMES[k] as readonly string[]).indexOf(a[k]));

/** Ce que reçoit le moteur de dessin (src/components/atelier/moteur.ts). */
export type Reglages = {
  taille: number;
  carrure: number;
  corps: number;
  cheveux: number;
  barbe: number;
  lunettes: number;
  sourcils: number;
  cils: number;
  levres: number;
  coiffe: number;
  cou: number;
  oreilles: number;
  haut: number;
  bas: number;
  couleurs: Record<Couleur, readonly [number, number, number]>;
};
export function reglages(a: Apparence): Reglages {
  return {
    taille: VALEURS_TAILLE[rang("taille", a)],
    carrure: VALEURS_CARRURE[rang("carrure", a)],
    corps: rang("corps", a),
    cheveux: rang("cheveux", a),
    barbe: rang("barbe", a),
    lunettes: rang("lunettes", a),
    sourcils: rang("sourcils", a),
    cils: rang("cils", a),
    levres: rang("levres", a),
    coiffe: rang("coiffe", a),
    cou: rang("cou", a),
    oreilles: rang("oreilles", a),
    haut: rang("haut", a),
    bas: rang("bas", a),
    couleurs: Object.fromEntries((Object.keys(COULEURS) as Couleur[]).map((k) => [k, couleurDe(k, a[k])])) as Reglages["couleurs"],
  };
}

/** La couleur d'un pot telle qu'elle sort sur la figurine (même lumière, même rendu que le moteur). */
export function couleurAffichee(c: readonly [number, number, number]): string {
  const ton = (v: number) => {
    v *= 0.56 * 1.5;
    v = (v * (2.51 * v + 0.03)) / (v * (2.43 * v + 0.59) + 0.14);
    v = Math.min(1, Math.max(0, v));
    return Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055));
  };
  return `rgb(${c.map(ton).join(" ")})`;
}
