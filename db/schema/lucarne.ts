/**
 * La lucarne (docs/design/lucarne/) : le meilleur tournoi de chaque compte.
 * Une ligne par compte : les points du meilleur tournoi (gardés seulement s'ils font mieux) et les coupes gagnées.
 * Sans compte, la progression reste sur l'appareil.
 */
import { check, index, integer, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { compte } from "./commun";

export const scoreLucarne = pgTable(
  "score_lucarne",
  {
    compteId: uuid("compte_id")
      .primaryKey()
      .references(() => compte.id, { onDelete: "cascade" }),
    /** Les points du meilleur tournoi. */
    points: integer("points").notNull(),
    /** Le plus loin atteint dans ce tournoi (0 à 7, 7 = la finale gagnée). */
    tour: integer("tour").notNull(),
    /** La figurine jouée pendant ce tournoi. */
    figurine: text("figurine").notNull(),
    /** Les tournois gagnés (finale comprise), tous comptés. */
    coupes: integer("coupes").notNull().default(0),
    faitLe: timestamp("fait_le", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
  },
  (t) => [
    index("score_lucarne_points").on(t.points),
    check("score_lucarne_positif", sql`${t.points} >= 0 and ${t.tour} >= 0 and ${t.tour} <= 7 and ${t.coupes} >= 0`),
  ],
);
