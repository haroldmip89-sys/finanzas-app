import { pgTable, primaryKey, text, timestamp, uuid } from "drizzle-orm/pg-core";

/**
 * One row per saved "resumen del día". The client generates the key when the
 * summary is opened and the row is inserted in the same transaction as the
 * movements, so a retry of the same summary can never create them twice.
 */
export const entryBatches = pgTable(
  "entry_batches",
  {
    // Clerk user id. The app has no users table (system-design.md §3).
    userId: text("user_id").notNull(),
    idempotencyKey: uuid("idempotency_key").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.idempotencyKey] })],
);
