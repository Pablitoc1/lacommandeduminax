/**
 * La balance (docs/briefs/la-balance.md) : les cartes perso de la bande, gardées pour les prochaines parties.
 * Les salons et les parties vivent dans la mémoire du serveur (src/server/salons/moteur.ts), pas en base.
 */
import { index, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { compte } from "./commun";

export const carteBalance = pgTable(
  "carte_balance",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    gauche: text("gauche").notNull(),
    droite: text("droite").notNull(),
    /** Seuls les comptes gardent leurs cartes (sans compte, la carte ne sert que dans le salon). */
    auteurId: uuid("auteur_id").references(() => compte.id, { onDelete: "set null" }),
    creeLe: timestamp("cree_le", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
  },
  (t) => [index("carte_balance_cree_le").on(t.creeLe)],
);
