import { sql } from "drizzle-orm";
import {
  bigint,
  boolean,
  check,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

import { ACCOUNT_COLOR_KEYS, DEFAULT_ACCOUNT_COLOR } from "@/lib/account-colors";

import { accountTypeEnum } from "./enums";

export const accounts = pgTable(
  "accounts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    // Clerk user id. The app has no users table (system-design.md §3).
    userId: text("user_id").notNull(),
    name: text("name").notNull(),
    type: accountTypeEnum("type").notNull(),
    // Cents of PEN; may be negative (credit card).
    initialBalanceCents: bigint("initial_balance_cents", { mode: "number" })
      .notNull()
      .default(0),
    // false = reserve: the balance is not counted as available money (spec 009a).
    includeInAvailable: boolean("include_in_available").notNull().default(true),
    // Reference colour (a key of the fixed palette) to recognise the account at a glance (spec 029).
    color: text("color").notNull().default(DEFAULT_ACCOUNT_COLOR),
    // Archive instead of deleting accounts that have transactions.
    archivedAt: timestamp("archived_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    unique("accounts_user_name_unique").on(t.userId, t.name),
    check(
      "accounts_color_allowed",
      sql`${t.color} in (${sql.raw(ACCOUNT_COLOR_KEYS.map((key) => `'${key}'`).join(", "))})`,
    ),
    // Target of the composite FK from transactions (ownership invariant).
    unique("accounts_id_user_unique").on(t.id, t.userId),
  ],
);
