import { sql } from "drizzle-orm";
import { bigint, boolean, check, date, foreignKey, integer, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

import { accounts } from "./accounts.table";

/**
 * Per-user preferences (one row per user, created the first time they are saved).
 * Without a row the app uses the defaults below. Today: the mindful purchase
 * feature (spec 010c) and the day the balance period starts on (spec 027).
 */
export const userSettings = pgTable(
  "user_settings",
  {
    // Clerk user id. The app has no users table (system-design.md §3).
    userId: text("user_id").primaryKey(),
    mindfulEnabled: boolean("mindful_enabled").notNull().default(true),
    // Cents of PEN: an expense above this shows the soft "think it over" hint.
    mindfulThresholdCents: bigint("mindful_threshold_cents", { mode: "number" })
      .notNull()
      .default(10000),
    // Default pause offered by "Pensarlo": 10 minutes or 24 hours.
    mindfulPauseMinutes: integer("mindful_pause_minutes").notNull().default(1440),
    // Day of the month (1-28) the balance period starts on, e.g. the pay day. 1 = calendar month.
    periodStartDay: integer("period_start_day").notNull().default(1),
    // The piggy bank (spec 028a): a real account that holds the saving. Off by default.
    piggyEnabled: boolean("piggy_enabled").notNull().default(false),
    piggyAccountId: uuid("piggy_account_id"),
    // Keep the history of period closings (and show the bell). Off by default.
    closingEnabled: boolean("closing_enabled").notNull().default(false),
    // Day it was turned on: only the periods that end after it are offered for closing.
    closingEnabledAt: date("closing_enabled_at", { mode: "string" }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    foreignKey({
      name: "user_settings_piggy_owner_fk",
      columns: [t.piggyAccountId, t.userId],
      foreignColumns: [accounts.id, accounts.userId],
    }).onDelete("restrict"),
    check("user_settings_piggy_needs_account", sql`${t.piggyEnabled} = false or ${t.piggyAccountId} is not null`),
    check("user_settings_threshold_positive", sql`${t.mindfulThresholdCents} > 0`),
    check("user_settings_pause_allowed", sql`${t.mindfulPauseMinutes} in (10, 1440)`),
    check("user_settings_period_start_day_range", sql`${t.periodStartDay} between 1 and 28`),
  ],
);
