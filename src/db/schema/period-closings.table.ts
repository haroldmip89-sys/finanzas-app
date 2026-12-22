import { sql } from "drizzle-orm";
import {
  bigint,
  boolean,
  check,
  date,
  foreignKey,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

import { accounts } from "./accounts.table";
import { transfers } from "./transfers.table";

/**
 * The closing of one balance period (spec 028a): what the person earned, spent and
 * set apart, kept as a snapshot so it can be audited later. A closing that is undone
 * is marked as reverted, never deleted. "Available without reserving" is not stored:
 * it is the positive balance minus what was reserved.
 */
export const periodClosings = pgTable(
  "period_closings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    // Clerk user id. The app has no users table (system-design.md §3).
    userId: text("user_id").notNull(),
    periodFrom: date("period_from", { mode: "string" }).notNull(),
    periodTo: date("period_to", { mode: "string" }).notNull(),
    // The start day of the period that was in force when it was closed.
    startDay: integer("start_day").notNull(),
    // Cents of PEN.
    incomeCents: bigint("income_cents", { mode: "number" }).notNull(),
    expenseCents: bigint("expense_cents", { mode: "number" }).notNull(),
    balanceCents: bigint("balance_cents", { mode: "number" }).notNull(),
    reservedCents: bigint("reserved_cents", { mode: "number" }).notNull().default(0),
    sourceAccountId: uuid("source_account_id"),
    piggyAccountId: uuid("piggy_account_id"),
    // The real transfer that set the money apart (null when nothing was reserved or it was undone).
    transferId: uuid("transfer_id"),
    // The reservation went to the virtual piggy bank (spec 031): no transfer and no accounts.
    reservedVirtual: boolean("reserved_virtual").notNull().default(false),
    seenAt: timestamp("seen_at", { withTimezone: true }),
    // When the notice was taken off the bell; the closing itself stays in the history.
    notificationDismissedAt: timestamp("notification_dismissed_at", { withTimezone: true }),
    revertedAt: timestamp("reverted_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    foreignKey({
      name: "period_closings_source_owner_fk",
      columns: [t.sourceAccountId, t.userId],
      foreignColumns: [accounts.id, accounts.userId],
    }).onDelete("restrict"),
    foreignKey({
      name: "period_closings_piggy_owner_fk",
      columns: [t.piggyAccountId, t.userId],
      foreignColumns: [accounts.id, accounts.userId],
    }).onDelete("restrict"),
    foreignKey({
      name: "period_closings_transfer_owner_fk",
      columns: [t.transferId, t.userId],
      foreignColumns: [transfers.id, transfers.userId],
    }).onDelete("restrict"),
    // One closing per period and person, unless it was undone (so it can be closed again).
    uniqueIndex("period_closings_user_period_unique")
      .on(t.userId, t.periodFrom)
      .where(sql`${t.revertedAt} is null`),
    index("period_closings_user_period_idx").on(t.userId, t.periodFrom.desc()),
    check("period_closings_range", sql`${t.periodFrom} <= ${t.periodTo}`),
    check("period_closings_reserved_valid", sql`${t.reservedCents} >= 0 and ${t.reservedCents} <= greatest(${t.balanceCents}, 0)`),
    // A reservation has its transfer (until it is undone) and both accounts.
    check(
      "period_closings_transfer_matches",
      sql`(${t.reservedCents} > 0 and not ${t.reservedVirtual}) = (${t.transferId} is not null) or ${t.revertedAt} is not null`,
    ),
    check(
      "period_closings_accounts_when_reserved",
      sql`${t.reservedCents} = 0 or ${t.reservedVirtual} or (${t.sourceAccountId} is not null and ${t.piggyAccountId} is not null)`,
    ),
    // A virtual reservation never has a transfer.
    check("period_closings_virtual_no_transfer", sql`not ${t.reservedVirtual} or ${t.transferId} is null`),
    // Lets the movements of the virtual piggy bank point at their closing with a composite key.
    unique("period_closings_id_user_unique").on(t.id, t.userId),
  ],
);
