import { sql } from "drizzle-orm";
import {
  bigint,
  check,
  date,
  index,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

import { goalStatusEnum } from "./enums";

/**
 * A savings goal. It is NOT a financial movement: its contributions never
 * touch balances, budgets or available money (spec 019).
 */
export const goals = pgTable(
  "goals",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    // Clerk user id. The app has no users table (system-design.md §3).
    userId: text("user_id").notNull(),
    name: text("name").notNull(),
    // Cents of PEN to reach.
    targetCents: bigint("target_cents", { mode: "number" }).notNull(),
    targetDate: date("target_date", { mode: "string" }),
    note: text("note"),
    status: goalStatusEnum("status").notNull().default("active"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    // Target of the composite FK that keeps contributions with the goal's owner.
    unique("goals_id_user_unique").on(t.id, t.userId),
    check("goals_target_positive", sql`${t.targetCents} > 0`),
    check("goals_name_length", sql`char_length(trim(${t.name})) between 1 and 60`),
    check("goals_note_length", sql`${t.note} is null or char_length(${t.note}) <= 120`),
    index("goals_user_status_idx").on(t.userId, t.status),
  ],
);
