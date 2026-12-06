import { isMonday } from "@/lib/dates";
import { dateString } from "@/lib/validation";

/** A week is identified by its Monday ("YYYY-MM-DD"). */
export const weekStartSchema = dateString.refine(isMonday, "La semana debe empezar un lunes");
