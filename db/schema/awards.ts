/**
 * Awards (The Jungles) : éditions, thèmes, questions, suggestions et résultats.
 * Les propositions, votes et réponses arrivent avec B4.
 */
import { sql } from "drizzle-orm";
import { boolean, check, index, integer, jsonb, pgEnum, pgTable, primaryKey, text, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { PHASES } from "../../src/lib/types";
import { oeuvre } from "./catalogue";
import { compte, groupe, octets } from "./commun";

/** Les étapes d'une édition, dans l'ordre (voir `src/lib/types.ts`). */
export const phaseEdition = pgEnum("phase_edition", PHASES as unknown as [string, ...string[]]);
export const origineEdition = pgEnum("origine_edition", ["site", "archive"]);
export const typeQuestion = pgEnum("type_question", ["categorie", "oeuvre", "note", "mot", "choix", "choix_multiple", "membre", "moment"]);
export const etapeQuestion = pgEnum("etape_question", ["propositions", "vote"]);

export const edition = pgTable(
  "edition",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    groupeId: uuid("groupe_id")
      .notNull()
      .references(() => groupe.id, { onDelete: "restrict" }),
    nom: text("nom").notNull(),
    numero: integer("numero").notNull(),
    annee: integer("annee").notNull(),
    origine: origineEdition("origine").notNull().default("site"),
    phase: phaseEdition("phase").notNull().default("preparation"),
    /** Dates prévues de chaque étape (ISO), réglées par l'administrateur. */
    dates: jsonb("dates").$type<Partial<Record<string, string>>>().notNull().default({}),
    /** Lien pour rejoindre la cérémonie (Discord). */
    lienCeremonie: text("lien_ceremonie"),
    /** Empreinte de la clé des réponses secrètes : détecte un changement de clé en cours d'édition. */
    empreinteCle: text("empreinte_cle"),
  },
  (t) => [
    uniqueIndex("edition_groupe_numero").on(t.groupeId, t.numero),
    check("edition_numero_positif", sql`${t.numero} > 0`),
  ],
);

export const theme = pgTable(
  "theme",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    editionId: uuid("edition_id")
      .notNull()
      .references(() => edition.id, { onDelete: "cascade" }),
    nom: text("nom").notNull(),
    ordre: integer("ordre").notNull(),
  },
  (t) => [uniqueIndex("theme_edition_nom").on(t.editionId, t.nom)],
);

export const question = pgTable(
  "question",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    editionId: uuid("edition_id")
      .notNull()
      .references(() => edition.id, { onDelete: "cascade" }),
    themeId: uuid("theme_id")
      .notNull()
      .references(() => theme.id, { onDelete: "cascade" }),
    /** Stable d'une édition à l'autre (« L'an dernier »). */
    code: text("code").notNull(),
    titre: text("titre").notNull(),
    aide: text("aide"),
    type: typeQuestion("type").notNull(),
    source: text("source"),
    etape: etapeQuestion("etape").notNull().default("propositions"),
    maxChoix: integer("max_choix").notNull().default(1),
    maxVote: integer("max_vote").notNull().default(0),
    options: jsonb("options").$type<string[]>(),
    secrete: boolean("secrete").notNull().default(false),
    ordre: integer("ordre").notNull(),
  },
  (t) => [
    uniqueIndex("question_edition_code").on(t.editionId, t.code),
    index("question_theme").on(t.themeId),
    check("question_max_choix", sql`${t.maxChoix} between 1 and 10`),
    check("question_max_vote", sql`${t.maxVote} between 0 and 5`),
  ],
);

/** Les plus gros succès proposés pour une question, préparés avec l'édition. */
export const suggestion = pgTable(
  "suggestion",
  {
    questionId: uuid("question_id")
      .notNull()
      .references(() => question.id, { onDelete: "cascade" }),
    oeuvreId: uuid("oeuvre_id")
      .notNull()
      .references(() => oeuvre.id, { onDelete: "cascade" }),
    ordre: integer("ordre").notNull(),
  },
  (t) => [primaryKey({ columns: [t.questionId, t.oeuvreId] })],
);

/**
 * Résultats d'une question : calculés à la fin du vote (B4), ou importés pour une archive.
 * Seuls les totaux restent : jamais qui a voté quoi.
 */
export const resultat = pgTable(
  "resultat",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    questionId: uuid("question_id")
      .notNull()
      .references(() => question.id, { onDelete: "cascade" }),
    rang: integer("rang").notNull(),
    /** Ordre d'affichage (les ex æquo ont le même rang). */
    ordre: integer("ordre").notNull(),
    /** Clé du candidat (œuvre ou "membre:<id>"), ou null pour un texte (archive, option, mot). */
    candidatCle: text("candidat_cle"),
    libelle: text("libelle").notNull(),
    points: integer("points"),
    premiers: integer("premiers"),
    nb: integer("nb"),
    /** Nombre de personnes qui ont répondu à la question (le même sur chaque ligne). */
    total: integer("total"),
  },
  (t) => [index("resultat_question").on(t.questionId), uniqueIndex("resultat_question_ordre").on(t.questionId, t.ordre)],
);

// --- B4 : propositions, nommés, réponses ---------------------------------------------

/** Propositions d'une catégorie : visibles des autres (sans les noms), modifiables pendant l'étape. */
export const proposition = pgTable(
  "proposition",
  {
    questionId: uuid("question_id")
      .notNull()
      .references(() => question.id, { onDelete: "cascade" }),
    compteId: uuid("compte_id")
      .notNull()
      .references(() => compte.id, { onDelete: "cascade" }),
    candidatCle: text("candidat_cle").notNull(),
    ordre: integer("ordre").notNull(),
  },
  (t) => [primaryKey({ columns: [t.questionId, t.compteId, t.candidatCle] }), index("proposition_compte").on(t.compteId)],
);

/** Les nommés d'une catégorie, figés au passage à l'étape « nominations ». */
export const nomme = pgTable(
  "nomme",
  {
    questionId: uuid("question_id")
      .notNull()
      .references(() => question.id, { onDelete: "cascade" }),
    candidatCle: text("candidat_cle").notNull(),
    nbPropositions: integer("nb_propositions").notNull(),
    ordre: integer("ordre").notNull(),
  },
  (t) => [primaryKey({ columns: [t.questionId, t.candidatCle] })],
);

/** Réponse signée : on sait qui a répondu, c'est le but (note, moment, réponses personnelles). Aucune heure. */
export const reponseSignee = pgTable(
  "reponse_signee",
  {
    questionId: uuid("question_id")
      .notNull()
      .references(() => question.id, { onDelete: "cascade" }),
    compteId: uuid("compte_id")
      .notNull()
      .references(() => compte.id, { onDelete: "cascade" }),
    valeur: jsonb("valeur").notNull(),
  },
  (t) => [primaryKey({ columns: [t.questionId, t.compteId] }), index("reponse_signee_compte").on(t.compteId)],
);

/**
 * Vote ou réponse secrète. Aucun lien avec le compte : la ligne est rangée sous un code HMAC
 * (compte + question) calculé avec une clé absente de la base ; le contenu est chiffré (AES-256-GCM).
 * Aucune heure. Tout est effacé à la fin du vote, seuls les totaux restent (`resultat`).
 */
export const reponseSecrete = pgTable(
  "reponse_secrete",
  {
    cle: text("cle").primaryKey(),
    questionId: uuid("question_id")
      .notNull()
      .references(() => question.id, { onDelete: "cascade" }),
    valeurChiffree: octets("valeur_chiffree").notNull(),
  },
  (t) => [index("reponse_secrete_question").on(t.questionId)],
);

/**
 * Copie privée de mes réponses secrètes (mot, mood, paris…), faite à la fin du vote juste avant leur effacement,
 * pour que mon récap « Mon année » reste complet (décision du PO du 17/12). Lisible par le compte seul :
 * contenu chiffré (AES-256-GCM, clé de l'édition), lié au compte. Jamais les votes des catégories.
 */
export const recapPrive = pgTable(
  "recap_prive",
  {
    editionId: uuid("edition_id")
      .notNull()
      .references(() => edition.id, { onDelete: "cascade" }),
    compteId: uuid("compte_id")
      .notNull()
      .references(() => compte.id, { onDelete: "cascade" }),
    contenuChiffre: octets("contenu_chiffre").notNull(),
  },
  (t) => [primaryKey({ columns: [t.editionId, t.compteId] })],
);
