import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { userSettings } from "@/db/schema";
import { createTestDb } from "@/db/test-db";
import type { Database } from "@/db/types";

import { createPeriodService } from "./period.service";

type TestDb = Awaited<ReturnType<typeof createTestDb>>;

const USER_A = "user_a";
const USER_B = "user_b";

describe("period service", () => {
  let t: TestDb;
  let service: ReturnType<typeof createPeriodService>;

  beforeAll(async () => {
    t = await createTestDb();
    service = createPeriodService(t.db as unknown as Database);
  });

  afterAll(async () => {
    await t.client.close();
  });

  beforeEach(async () => {
    await t.client.exec("TRUNCATE user_settings");
  });

  it("is day 1 (the calendar month) until the person chooses another, without creating a row", async () => {
    expect(await service.get(USER_A)).toEqual({ startDay: 1 });
    expect(await t.db.select().from(userSettings)).toHaveLength(0);
  });

  it("saves the day and remembers it, always in the same row", async () => {
    await service.save(USER_A, { startDay: 28 });
    await service.save(USER_A, { startDay: 15 });

    expect(await service.get(USER_A)).toEqual({ startDay: 15 });
    expect(await t.db.select().from(userSettings)).toHaveLength(1);
  });

  it("keeps each person's day apart", async () => {
    await service.save(USER_A, { startDay: 28 });

    expect(await service.get(USER_B)).toEqual({ startDay: 1 });
  });

  it("does not touch the mindful purchase settings of the same row", async () => {
    await t.db.insert(userSettings).values({ userId: USER_A, mindfulEnabled: false, mindfulThresholdCents: 25000 });

    await service.save(USER_A, { startDay: 28 });

    const [row] = await t.db.select().from(userSettings);
    expect(row).toMatchObject({ mindfulEnabled: false, mindfulThresholdCents: 25000, periodStartDay: 28 });
  });

  it("rejects a day outside 1 to 28, in the service and in the database", async () => {
    await expect(service.save(USER_A, { startDay: 0 })).rejects.toThrow();
    await expect(service.save(USER_A, { startDay: 29 })).rejects.toThrow();
    await expect(service.save(USER_A, { startDay: 10.5 })).rejects.toThrow();
    await expect(t.db.insert(userSettings).values({ userId: USER_B, periodStartDay: 31 })).rejects.toThrow();
  });
});
