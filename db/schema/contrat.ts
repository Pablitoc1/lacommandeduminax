/**
 * Le contrat : le parrain confie en secret à un membre une cible et une mission, sur le site ou dans la vraie vie.
 * Brief : docs/briefs/contrat.md. Décisions : docs/decisions/validees/2026-12-17-contrat-regles.md.
 * Le secret tient ici : seul le tueur lit son contrat tant qu'il est en cours ; l'auteur d'une mission n'est jamais montré.
 */
import { sql } from "drizzle-orm";
import { boolean, check, index, integer, jsonb, pgEnum, pgTable, primaryKey, text, timestamp, uniqueIndex, uuid, type AnyPgColumn } from "drizzle-orm/pg-core";
import { compte, fichier } from "./commun";

const horodatage = (nom: string) => timestamp(nom, { withTimezone: true, mode: "date" });

export const sorteContrat = pgEnum("sorte_contrat", ["site", "vraie_vie"]);
export const etatContrat = pgEnum("etat_contrat", ["propose", "en_cours", "preuve", "vote", "rempli", "rate", "annule"]);

/** Ce que le site vérifie tout seul pour un contrat « Sur le site » (jamais les votes des Jungles). */
export type RegleContrat =
  /** La cible place la carte de ce membre (figurine, ou « * » : tiré au sort au moment du contrat) tout en haut ou tout en bas d'une tierlist. */
  | { type: "tierlist_place"; figurine: string; ligne: "haut" | "bas" }
  /** La cible crée une tierlist dont le titre contient ce mot. */
  | { type: "tierlist_creer"; mot: string };

/** La pile du parrain : les missions, écrites en secret par les membres. */
export const missionContrat = pgTable(
  "mission_contrat",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    /** Liste de départ : son code (stable), pour ne l'ajouter qu'une fois. Vide pour une mission écrite par un membre. */
    code: text("code").unique(),
    /** Écrite à la deuxième personne, pour le tueur : « Fais-lui dire… ». « {membre} » : le membre de la règle. */
    texte: text("texte").notNull(),
    sorte: sorteContrat("sorte").notNull(),
    regle: jsonb("regle").$type<RegleContrat>(),
    /** Jamais montré à personne. Sert seulement à ne pas tirer sa propre mission. */
    auteurId: uuid("auteur_id").references(() => compte.id, { onDelete: "set null" }),
    /** Visée par son auteur : ce membre sera la cible. Vide : n'importe qui. */
    cibleId: uuid("cible_id").references(() => compte.id, { onDelete: "set null" }),
    /** Le délai choisi par son auteur, en jours, à partir de l'acceptation. */
    jours: integer("jours").notNull().default(7),
    /** Retirée par l'admin : plus jamais tirée. */
    retireeLe: horodatage("retiree_le"),
    creeLe: horodatage("cree_le").notNull().defaultNow(),
  },
  (t) => [
    check("mission_texte_longueur", sql`char_length(${t.texte}) between 8 and 200`),
    check("mission_regle_site", sql`(${t.sorte} = 'site') = (${t.regle} is not null)`),
    check("mission_jours", sql`${t.jours} between 1 and 30`),
  ],
);

export const contrat = pgTable(
  "contrat",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tueurId: uuid("tueur_id")
      .notNull()
      .references(() => compte.id, { onDelete: "cascade" }),
    cibleId: uuid("cible_id")
      .notNull()
      .references(() => compte.id, { onDelete: "cascade" }),
    missionId: uuid("mission_id").references(() => missionContrat.id, { onDelete: "set null" }),
    /** Copie de la mission au moment du tirage (la pile peut changer ensuite). */
    texte: text("texte").notNull(),
    sorte: sorteContrat("sorte").notNull(),
    /** La règle, avec le membre tiré au sort s'il y en avait un. */
    regle: jsonb("regle").$type<RegleContrat>(),
    etat: etatContrat("etat").notNull().default("propose"),
    /** Le contrat refusé par sa cible que celui-ci remplace. */
    remplaceId: uuid("remplace_id").references((): AnyPgColumn => contrat.id, { onDelete: "set null" }),
    creeLe: horodatage("cree_le").notNull().defaultNow(),
    accepteLe: horodatage("accepte_le"),
    /** Copie du délai de la mission, en jours. */
    jours: integer("jours").notNull().default(7),
    /** Fin du délai, fixée à l'acceptation. */
    echeance: horodatage("echeance"),
    /** Vraie vie : la preuve du tueur (une phrase, une photo ou une vidéo, ou rien). Le fichier est effacé après le vote. */
    preuveTexte: text("preuve_texte"),
    preuveFichierId: uuid("preuve_fichier_id").references(() => fichier.id, { onDelete: "set null" }),
    preuveLe: horodatage("preuve_le"),
    /** La cible a nié : la bande vote jusqu'à cette heure. */
    voteFinLe: horodatage("vote_fin_le"),
    /** La cible a avoué. */
    aveu: boolean("aveu").notNull().default(false),
    resoluLe: horodatage("resolu_le"),
  },
  (t) => [
    index("contrat_tueur").on(t.tueurId, t.creeLe),
    /** Un contrat à la fois par tueur (choix par défaut du brief). */
    uniqueIndex("contrat_un_a_la_fois").on(t.tueurId).where(sql`${t.etat} in ('propose', 'en_cours', 'preuve', 'vote')`),
    index("contrat_cible").on(t.cibleId, t.resoluLe),
    index("contrat_ouverts").on(t.etat).where(sql`${t.etat} in ('en_cours', 'preuve', 'vote')`),
    check("contrat_pas_soi", sql`${t.tueurId} <> ${t.cibleId}`),
  ],
);

/** Le vote de la bande sur un contrat de la vraie vie nié par sa cible. */
export const voteContrat = pgTable(
  "vote_contrat",
  {
    contratId: uuid("contrat_id")
      .notNull()
      .references(() => contrat.id, { onDelete: "cascade" }),
    compteId: uuid("compte_id")
      .notNull()
      .references(() => compte.id, { onDelete: "cascade" }),
    valide: boolean("valide").notNull(),
    creeLe: horodatage("cree_le").notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.contratId, t.compteId] })],
);
