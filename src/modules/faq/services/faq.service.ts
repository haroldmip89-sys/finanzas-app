import { asc, eq } from "drizzle-orm";

import { db as defaultDb } from "@/db/client";
import { faqEntries } from "@/db/schema";
import type { Database } from "@/db/types";
import { isMascotPose } from "@/lib/mascot-poses";

import type { FaqItem } from "../types/faq.types";

/**
 * The frequently asked questions. They are content of the app, the same for
 * everyone (no user_id): only the published ones, in their position order.
 */
export function createFaqService(db: Database) {
  async function list(): Promise<FaqItem[]> {
    const rows = await db
      .select()
      .from(faqEntries)
      .where(eq(faqEntries.published, true))
      .orderBy(asc(faqEntries.position));

    return rows.map((row) => ({
      id: row.id,
      question: row.question,
      answer: row.answer,
      // The database already restricts the pose; this only narrows the type.
      pose: isMascotPose(row.pose) ? row.pose : "happy",
    }));
  }

  return { list };
}

export const faqService = createFaqService(defaultDb);
