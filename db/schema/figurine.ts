/**
 * Les figurines faites dans l'atelier (le PO, 18/12 : docs/design/atelier/). Une par compte : la dernière enregistrée.
 * Le compte la porte quand `compte.figurine` vaut `perso.<compte>.<version>` (src/lib/figurines.ts) ; s'il reprend une figurine
 * de la bande, celle-ci reste ici pour la retrouver dans l'atelier.
 * Le portrait est dessiné par le navigateur à l'enregistrement, vérifié et réduit par le serveur, et gardé en base
 * (quelques dizaines de Ko) : il part avec les sauvegardes, sans fichier à part.
 */
import { jsonb, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import type { Apparence } from "../../src/lib/apparence";
import { compte, octets } from "./commun";

export const figurinePerso = pgTable("figurine_perso", {
  compteId: uuid("compte_id")
    .primaryKey()
    .references(() => compte.id, { onDelete: "cascade" }),
  /** Les choix de l'atelier (listes fermées de src/lib/apparence.ts). */
  apparence: jsonb("apparence").$type<Apparence>().notNull(),
  /** L'empreinte de l'apparence : elle change l'adresse du portrait à chaque modification. */
  version: text("version").notNull(),
  portrait512: octets("portrait_512").notNull(),
  portrait256: octets("portrait_256").notNull(),
  portrait128: octets("portrait_128").notNull(),
  modifieLe: timestamp("modifie_le", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
});
