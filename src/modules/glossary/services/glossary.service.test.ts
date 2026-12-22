import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { glossaryTerms } from "@/db/schema";
import { createTestDb } from "@/db/test-db";
import type { Database } from "@/db/types";

import { createGlossaryService } from "./glossary.service";

type TestDb = Awaited<ReturnType<typeof createTestDb>>;

describe("glossary service", () => {
  let t: TestDb;
  let service: ReturnType<typeof createGlossaryService>;

  beforeAll(async () => {
    t = await createTestDb();
    service = createGlossaryService(t.db as unknown as Database);
  });

  afterAll(async () => {
    await t.client.close();
  });

  describe("with the terms that come with the migration", () => {
    it("lists the 21 published terms in their order, each with its pose", async () => {
      const items = await service.list();

      expect(items).toHaveLength(21);
      expect(items[0].term).toBe("Saldo de una cuenta");
      expect(items.map((i) => i.term)).toEqual(expect.arrayContaining(["Alcancía", "Alcancía virtual", "Liberar", "Libre en la Alcancía", "Reservar", "Cierre del período", "Calibrar saldo"]));
      expect(items.every((i) => i.definition.length > 0)).toBe(true);
      expect(new Set(items.map((i) => i.pose))).toContain("rich");
    });

    it("does not say the goals move the available money", async () => {
      const goal = (await service.list()).find((i) => i.term === "Meta de ahorro");

      expect(goal?.definition).toMatch(/no mueven tu dinero/);
    });
  });

  describe("with terms added later", () => {
    beforeEach(async () => {
      await t.client.exec("TRUNCATE glossary_terms");
    });

    it("shows a term added with SQL, in the place its position says", async () => {
      await t.db.insert(glossaryTerms).values([
        { position: 20, term: "B", definition: "b" },
        { position: 10, term: "A", definition: "a", pose: "cool" },
      ]);

      const items = await service.list();
      expect(items.map((i) => i.term)).toEqual(["A", "B"]);
      expect(items[0].pose).toBe("cool");
    });

    it("hides the terms that are not published", async () => {
      await t.db.insert(glossaryTerms).values([
        { position: 1, term: "Visible", definition: "v" },
        { position: 2, term: "Oculto", definition: "o", published: false },
      ]);

      expect((await service.list()).map((i) => i.term)).toEqual(["Visible"]);
    });

    it("the database rejects a pose that does not exist", async () => {
      await expect(
        t.db.insert(glossaryTerms).values({ position: 1, term: "T", definition: "D", pose: "angry" }),
      ).rejects.toThrow();
    });

    it("the database rejects two terms in the same position and empty texts", async () => {
      await t.db.insert(glossaryTerms).values({ position: 1, term: "T", definition: "D" });

      await expect(t.db.insert(glossaryTerms).values({ position: 1, term: "T2", definition: "D2" })).rejects.toThrow();
      await expect(t.db.insert(glossaryTerms).values({ position: 2, term: "  ", definition: "D" })).rejects.toThrow();
    });
  });
});
