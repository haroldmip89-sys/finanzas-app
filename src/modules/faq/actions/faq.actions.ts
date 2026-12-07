"use server";

import type { ActionResult } from "@/lib/action-result";
import { requireUserId } from "@/lib/auth";
import { runAction } from "@/lib/run-action";

import { faqService } from "../services/faq.service";
import type { FaqItem } from "../types/faq.types";

export async function listFaqAction(): Promise<ActionResult<FaqItem[]>> {
  return runAction(async () => {
    // The questions are the same for everyone, but only people with a session read them.
    await requireUserId();
    return faqService.list();
  });
}
