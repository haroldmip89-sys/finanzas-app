import { z } from "zod";

import { PERIOD_START_DAY_MAX, PERIOD_START_DAY_MIN } from "@/lib/dates";

export const periodSettingsSchema = z.object({
  startDay: z
    .number("Valor inválido")
    .int("Valor inválido")
    .min(PERIOD_START_DAY_MIN, `El día debe estar entre ${PERIOD_START_DAY_MIN} y ${PERIOD_START_DAY_MAX}`)
    .max(PERIOD_START_DAY_MAX, `El día debe estar entre ${PERIOD_START_DAY_MIN} y ${PERIOD_START_DAY_MAX}`),
});

export type PeriodSettings = z.infer<typeof periodSettingsSchema>;
