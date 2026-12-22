"use server";

import type { ActionResult } from "@/lib/action-result";
import { requireUserId } from "@/lib/auth";
import { runAction } from "@/lib/run-action";

import { glossaryService } from "../services/glossary.service";
import type { GlossaryItem } from "../types/glossary.types";

export async function listGlossaryAction(): Promise<ActionResult<GlossaryItem[]>> {
  return runAction(async () => {
    // The glossary is the same for everyone, but only people with a session read it.
    await requireUserId();
    return glossaryService.list();
  });
}
