import { describe, expect, it } from "vitest";

import { BATCH_MESSAGES, MAX_BATCH_ENTRIES } from "../constants/entry-batch";
import { entryBatchSchema } from "./entry-batch.schema";

const KEY = "11111111-1111-4111-8111-111111111111";
const ACCOUNT = "22222222-2222-4222-8222-222222222222";
const CATEGORY = "33333333-3333-4333-8333-333333333333";

const entry = (extra: Record<string, unknown> = {}) => ({
  accountId: ACCOUNT,
  categoryId: CATEGORY,
  type: "expense",
  amountCents: 1850,
  ...extra,
});

const batch = (extra: Record<string, unknown> = {}) => ({
  idempotencyKey: KEY,
  date: "2026-11-15",
  entries: [entry()],
  ...extra,
});

describe("entryBatchSchema", () => {
  it("accepts a valid batch", () => {
    expect(entryBatchSchema.safeParse(batch()).success).toBe(true);
  });

  it("needs at least one entry", () => {
    const result = entryBatchSchema.safeParse(batch({ entries: [] }));

    expect(result.success).toBe(false);
    expect(result.error?.issues[0].message).toBe(BATCH_MESSAGES.noEntries);
  });

  it("accepts exactly the maximum and rejects one more", () => {
    const many = (n: number) => Array.from({ length: n }, () => entry());

    expect(entryBatchSchema.safeParse(batch({ entries: many(MAX_BATCH_ENTRIES) })).success).toBe(true);
    const over = entryBatchSchema.safeParse(batch({ entries: many(MAX_BATCH_ENTRIES + 1) }));
    expect(over.success).toBe(false);
    expect(over.error?.issues[0].message).toBe(BATCH_MESSAGES.tooMany);
  });

  it.each([
    ["zero amount", entry({ amountCents: 0 })],
    ["negative amount", entry({ amountCents: -5 })],
    ["decimal amount", entry({ amountCents: 10.5 })],
    ["huge amount", entry({ amountCents: 1e15 })],
    ["bad type", entry({ type: "transfer" })],
    ["bad account", entry({ accountId: "x" })],
    ["bad category", entry({ categoryId: "x" })],
  ])("rejects an entry with %s", (_label, bad) => {
    expect(entryBatchSchema.safeParse(batch({ entries: [bad] })).success).toBe(false);
  });

  it.each([
    ["a bad key", { idempotencyKey: "abc" }],
    ["a missing key", { idempotencyKey: undefined }],
    ["a bad date", { date: "2026-02-30" }],
    ["an old date", { date: "1999-12-31" }],
  ])("rejects %s", (_label, extra) => {
    expect(entryBatchSchema.safeParse(batch(extra)).success).toBe(false);
  });
});
