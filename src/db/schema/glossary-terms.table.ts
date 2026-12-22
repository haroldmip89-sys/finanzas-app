import { sql } from "drizzle-orm";
import { boolean, check, integer, pgTable, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";

/**
 * The glossary (spec 030): content of the app, the same for every person, so it has no
 * `user_id`. Terms are added or hidden with SQL; the first ones come with the migration.
 */
export const glossaryTerms = pgTable(
  "glossary_terms",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    // Order in the list; unique so two terms never fight for the same place.
    position: integer("position").notNull(),
    term: text("term").notNull(),
    definition: text("definition").notNull(),
    // Pose of the pig shown next to the term (one of the poses of `Mascot`).
    pose: text("pose").notNull().default("happy"),
    published: boolean("published").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("glossary_terms_position_unique").on(t.position),
    check(
      "glossary_terms_pose_allowed",
      sql`${t.pose} in ('happy', 'celebrating', 'thinking', 'worried', 'sleeping', 'rich', 'cool')`,
    ),
    check("glossary_terms_text_not_empty", sql`char_length(trim(${t.term})) > 0 and char_length(trim(${t.definition})) > 0`),
  ],
);
