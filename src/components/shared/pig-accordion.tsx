"use client";

import type { MascotPose } from "@/lib/mascot-poses";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

import { Mascot } from "./mascot";

/** Size (px) of the pig next to each title. */
const PIG_SIZE = 32;

export type PigAccordionItem = {
  id: string;
  title: string;
  body: string;
  pose: MascotPose;
};

type PigAccordionProps = {
  items: PigAccordionItem[];
  /** Accessible name of the list. */
  label: string;
};

/**
 * Titles with their text, one open at a time, each with an animated pig of its pose.
 * Shared by the frequently asked questions and the glossary.
 */
export function PigAccordion({ items, label }: PigAccordionProps) {
  return (
    <Accordion aria-label={label} className="rounded-2xl border border-border bg-card px-4 text-card-foreground">
      {items.map((item) => (
        <AccordionItem key={item.id} value={item.id}>
          <AccordionTrigger className="min-h-14 items-center gap-3 py-3 text-[15px] font-semibold hover:no-underline">
            <Mascot pose={item.pose} size={PIG_SIZE} animated />
            <span className="min-w-0 flex-1">{item.title}</span>
          </AccordionTrigger>
          <AccordionContent className="pl-11 text-[15px] text-muted-foreground">{item.body}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
