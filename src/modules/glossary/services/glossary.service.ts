import { asc, eq } from "drizzle-orm";

import { db as defaultDb } from "@/db/client";
import { glossaryTerms } from "@/db/schema";
import type { Database } from "@/db/types";
import { isMascotPose } from "@/lib/mascot-poses";

import type { GlossaryItem } from "../types/glossary.types";

/**
 * The glossary. It is content of the app, the same for everyone (no user_id): only
 * the published terms, in their position order.
 */
export function createGlossaryService(db: Database) {
  async function list(): Promise<GlossaryItem[]> {
    const rows = await db
      .select()
      .from(glossaryTerms)
      .where(eq(glossaryTerms.published, true))
      .orderBy(asc(glossaryTerms.position));

    return rows.map((row) => ({
      id: row.id,
      term: row.term,
      definition: row.definition,
      // The database already restricts the pose; this only narrows the type.
      pose: isMascotPose(row.pose) ? row.pose : "happy",
    }));
  }

  return { list };
}

export const glossaryService = createGlossaryService(defaultDb);
