import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { faqEntries } from "@/db/schema";
import { createTestDb } from "@/db/test-db";
import type { Database } from "@/db/types";

import { createFaqService } from "./faq.service";

type TestDb = Awaited<ReturnType<typeof createTestDb>>;

describe("faq service", () => {
  let t: TestDb;
  let service: ReturnType<typeof createFaqService>;

  beforeAll(async () => {
    t = await createTestDb();
    service = createFaqService(t.db as unknown as Database);
  });

  afterAll(async () => {
    await t.client.close();
  });

  describe("with the questions that come with the migration", () => {
    it("lists the published questions in their order, each with its pose", async () => {
      const items = await service.list();

      expect(items).toHaveLength(33);
      expect(items.map((i) => i.question)).toContain("¿Qué es una meta de ahorro y mueve mi dinero?");
      expect(items[0].question).toBe("¿Por dónde empiezo?");
      expect(items.map((i) => i.question)).toContain("¿Aparto mi ahorro en otra cuenta o de forma virtual?");
      expect(items.at(-1)?.question).toBe("¿Puedo aportar a mis metas con el dinero de mi Alcancía?");
      // The available money now says what is set apart in the virtual piggy bank.
      expect(items[1].answer).toMatch(/Alcancía virtual/);
      expect(items[1].answer).toMatch(/Las metas no lo cambian/);
      // Reserved money is an account switched off, not a goal.
      expect(items[1].answer).not.toMatch(/reservado en metas/i);
      expect(items.every((i) => i.answer.length > 0)).toBe(true);
      // Honest about who can see the data.
      expect(items[9].answer).toMatch(/administrador/);
      expect(items[9].answer).not.toMatch(/nadie más/);
      expect(new Set(items.map((i) => i.pose))).toContain("rich");
      expect(new Set(items.map((i) => i.pose))).toContain("cool");
    });
  });

  describe("with questions added later", () => {
    beforeEach(async () => {
      await t.client.exec("TRUNCATE faq_entries");
    });

    it("shows a question added with SQL, in the place its position says", async () => {
      await t.db.insert(faqEntries).values([
        { position: 20, question: "B", answer: "b" },
        { position: 10, question: "A", answer: "a", pose: "cool" },
      ]);

      expect((await service.list()).map((i) => i.question)).toEqual(["A", "B"]);
      expect((await service.list())[0].pose).toBe("cool");
    });

    it("hides the questions that are not published", async () => {
      await t.db.insert(faqEntries).values([
        { position: 1, question: "Visible", answer: "v" },
        { position: 2, question: "Oculta", answer: "o", published: false },
      ]);

      expect((await service.list()).map((i) => i.question)).toEqual(["Visible"]);
    });

    it("the database rejects a pose that does not exist", async () => {
      await expect(
        t.db.insert(faqEntries).values({ position: 1, question: "Q", answer: "A", pose: "angry" }),
      ).rejects.toThrow();
    });

    it("the database rejects two questions in the same position and empty texts", async () => {
      await t.db.insert(faqEntries).values({ position: 1, question: "Q", answer: "A" });

      await expect(t.db.insert(faqEntries).values({ position: 1, question: "Q2", answer: "A2" })).rejects.toThrow();
      await expect(t.db.insert(faqEntries).values({ position: 2, question: "  ", answer: "A" })).rejects.toThrow();
    });
  });
});
