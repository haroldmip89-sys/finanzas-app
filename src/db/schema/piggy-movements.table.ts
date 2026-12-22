import { sql } from "drizzle-orm";
import { bigint, check, date, foreignKey, index, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

import { periodClosings } from "./period-closings.table";

/**
 * What was set apart in, and released from, the virtual piggy bank (spec 031). The balance is
 * not stored: it is reserved minus released. A movement is never edited; it is corrected with
 * the opposite one. A reservation made by a period closing points at it, and goes with it if
 * the closing is undone.
 */
export const piggyMovements = pgTable(
  "piggy_movements",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    // Clerk user id. The app has no users table (system-design.md §3).
    userId: text("user_id").notNull(),
    kind: text("kind").notNull(),
    // Cents of PEN, always positive; the sign comes from `kind`.
    amountCents: bigint("amount_cents", { mode: "number" }).notNull(),
    // Local calendar day in America/Lima, no time.
    date: date("date", { mode: "string" }).notNull(),
    note: text("note"),
    closingId: uuid("closing_id"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    foreignKey({
      name: "piggy_movements_closing_owner_fk",
      columns: [t.closingId, t.userId],
      foreignColumns: [periodClosings.id, periodClosings.userId],
    }).onDelete("restrict"),
    index("piggy_movements_user_date_idx").on(t.userId, t.date.desc()),
    check("piggy_movements_kind_allowed", sql`${t.kind} in ('reserve', 'release')`),
    check("piggy_movements_amount_positive", sql`${t.amountCents} > 0`),
    // Only a reservation can come from a closing.
    check("piggy_movements_closing_is_reserve", sql`${t.closingId} is null or ${t.kind} = 'reserve'`),
  ],
);
