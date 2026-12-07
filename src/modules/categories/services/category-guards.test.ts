import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { categories } from "@/db/schema";
import { createTestDb } from "@/db/test-db";
import type { Database } from "@/db/types";
import { AppError } from "@/lib/errors";

import { assertExpenseCategory } from "./category-guards";

type TestDb = Awaited<ReturnType<typeof createTestDb>>;

const USER_A = "user_a";
const USER_B = "user_b";
const OPTIONS = { notExpenseMessage: "Elige una categoría de gasto." };

describe("assertExpenseCategory", () => {
  let t: TestDb;
  let db: Database;

  beforeAll(async () => {
    t = await createTestDb();
    db = t.db as unknown as Database;
  });

  afterAll(async () => {
    await t.client.close();
  });

  beforeEach(async () => {
    await t.client.exec("TRUNCATE categories RESTART IDENTITY CASCADE");
  });

  async function seed(
    values: Partial<typeof categories.$inferInsert> = {},
  ): Promise<string> {
    const [row] = await t.db
      .insert(categories)
      .values({ userId: USER_A, name: "Ropa", kind: "expense", icon: "shirt", ...values })
      .returning();
    return row.id;
  }

  async function failure(promise: Promise<unknown>): Promise<string | undefined> {
    try {
      await promise;
    } catch (error) {
      expect(error).toBeInstanceOf(AppError);
      expect((error as AppError).code).toBe("VALIDATION");
      return (error as AppError).fieldErrors?.categoryId;
    }
    return undefined;
  }

  it("accepts an active expense category of the user", async () => {
    const id = await seed();

    await expect(assertExpenseCategory(db, USER_A, id, OPTIONS)).resolves.toBeUndefined();
  });

  it("rejects a category that does not exist or belongs to another user", async () => {
    const id = await seed({ userId: USER_B });

    expect(await failure(assertExpenseCategory(db, USER_A, id, OPTIONS))).toBe("La categoría no existe.");
    expect(
      await failure(assertExpenseCategory(db, USER_A, "11111111-1111-4111-8111-111111111111", OPTIONS)),
    ).toBe("La categoría no existe.");
  });

  it("rejects a system category (balance adjustments) as if it did not exist", async () => {
    const id = await seed({ name: "Ajuste", systemKey: "adjustment_expense" });

    expect(await failure(assertExpenseCategory(db, USER_A, id, OPTIONS))).toBe("La categoría no existe.");
  });

  it("rejects an income category with the message of the caller", async () => {
    const id = await seed({ name: "Sueldo", kind: "income" });

    expect(await failure(assertExpenseCategory(db, USER_A, id, OPTIONS))).toBe("Elige una categoría de gasto.");
    expect(
      await failure(assertExpenseCategory(db, USER_A, id, { notExpenseMessage: "Solo gastos." })),
    ).toBe("Solo gastos.");
  });

  it("rejects an archived category unless the record already uses it", async () => {
    const id = await seed({ archivedAt: new Date() });

    expect(await failure(assertExpenseCategory(db, USER_A, id, OPTIONS))).toBe("La categoría está archivada.");
    expect(await failure(assertExpenseCategory(db, USER_A, id, { ...OPTIONS, keepId: id }))).toBeUndefined();
    expect(await failure(assertExpenseCategory(db, USER_A, id, { ...OPTIONS, keepId: null }))).toBe(
      "La categoría está archivada.",
    );
  });
});
