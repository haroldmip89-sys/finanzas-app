import { sql } from "drizzle-orm";
import { boolean, check, integer, pgTable, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";

/**
 * Frequently asked questions (spec 024): content of the app, the same for every
 * person, so it has no `user_id`. Rows are added or hidden with SQL; the first
 * ones come with the migration.
 */
export const faqEntries = pgTable(
  "faq_entries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    // Order in the list; unique so two questions never fight for the same place.
    position: integer("position").notNull(),
    question: text("question").notNull(),
    answer: text("answer").notNull(),
    // Pose of the pig shown next to the question (one of the poses of `Mascot`).
    pose: text("pose").notNull().default("happy"),
    published: boolean("published").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("faq_entries_position_unique").on(t.position),
    check(
      "faq_entries_pose_allowed",
      sql`${t.pose} in ('happy', 'celebrating', 'thinking', 'worried', 'sleeping', 'rich', 'cool')`,
    ),
    check("faq_entries_text_not_empty", sql`char_length(trim(${t.question})) > 0 and char_length(trim(${t.answer})) > 0`),
  ],
);
