/**
 * La course du rat (docs/design/course-du-rat/) : le meilleur magot de chaque compte.
 * Une ligne par compte, gardée seulement si la nouvelle course fait mieux. Sans compte, le record reste sur l'appareil.
 */
import { check, index, integer, pgTable, timestamp, uuid } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { compte } from "./commun";

export const scoreCourse = pgTable(
  "score_course",
  {
    compteId: uuid("compte_id")
      .primaryKey()
      .references(() => compte.id, { onDelete: "cascade" }),
    /** Le magot, en euros. */
    magot: integer("magot").notNull(),
    billets: integer("billets").notNull(),
    /** Durée de la course, en secondes. */
    duree: integer("duree").notNull(),
    faitLe: timestamp("fait_le", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
  },
  (t) => [index("score_course_magot").on(t.magot), check("score_course_positif", sql`${t.magot} >= 0 and ${t.billets} >= 0 and ${t.duree} >= 0`)],
);
