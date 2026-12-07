import { eq } from "drizzle-orm";

import { db as defaultDb } from "@/db/client";
import { userSettings } from "@/db/schema";
import type { Database } from "@/db/types";

import { DEFAULT_PERIOD_START_DAY } from "../constants/period";
import { periodSettingsSchema, type PeriodSettings } from "../schemas/period.schema";

/** The day the balance period starts on, per person. Without a saved row it is day 1. */
export function createPeriodService(db: Database) {
  async function get(userId: string): Promise<PeriodSettings> {
    const [row] = await db
      .select({ startDay: userSettings.periodStartDay })
      .from(userSettings)
      .where(eq(userSettings.userId, userId));
    return { startDay: row?.startDay ?? DEFAULT_PERIOD_START_DAY };
  }

  /** Creates the settings row the first time; it only touches this column. */
  async function save(userId: string, input: PeriodSettings): Promise<PeriodSettings> {
    const data = periodSettingsSchema.parse(input);
    await db
      .insert(userSettings)
      .values({ userId, periodStartDay: data.startDay })
      .onConflictDoUpdate({ target: userSettings.userId, set: { periodStartDay: data.startDay } });
    return data;
  }

  return { get, save };
}

export const periodService = createPeriodService(defaultDb);
