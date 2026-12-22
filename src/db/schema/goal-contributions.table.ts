import { sql } from "drizzle-orm";
import {
  bigint,
  boolean,
  check,
  date,
  foreignKey,
  index,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

import { goals } from "./goals.table";

/**
 * Money set aside for a goal: positive for a contribution, negative for a
 * withdrawal. A record only: it never moves money between accounts.
 */
export const goalContributions = pgTable(
  "goal_contributions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").notNull(),
    goalId: uuid("goal_id").notNull(),
    // Cents of PEN; never 0. Negative = withdrawal.
    amountCents: bigint("amount_cents", { mode: "number" }).notNull(),
    date: date("date", { mode: "string" }).notNull(),
    // Assigned from the piggy bank (spec 028b): the money stays set apart, now for this goal.
    fromPiggy: boolean("from_piggy").notNull().default(false),
    note: text("note"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    // Same owner as the goal; a goal with contributions cannot be deleted.
    foreignKey({
      name: "goal_contributions_goal_owner_fk",
      columns: [t.goalId, t.userId],
      foreignColumns: [goals.id, goals.userId],
    }).onDelete("restrict"),
    check("goal_contributions_amount_nonzero", sql`${t.amountCents} <> 0`),
    check("goal_contributions_note_length", sql`${t.note} is null or char_length(${t.note}) <= 120`),
    index("goal_contributions_goal_date_idx").on(t.goalId, t.date.desc()),
    index("goal_contributions_user_date_idx").on(t.userId, t.date.desc()),
  ],
);
