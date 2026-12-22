import { useId } from "react";

import { cn } from "@/lib/utils";

// Brand colours of the drawing (the same as the mascot).
const INK = "#331660";
const NOSTRIL = "#B83D68";
const SNOUT = "#FF7FA6";
const CHEEK = "#FF5C8A";
const COIN = "#FDA43E";

type PiggyBankArtProps = {
  /** Width in pixels (the height follows: 200 x 150). */
  size?: number;
  className?: string;
};

/**
 * A piggy bank (alcancía), flat with soft gradients like the mascot, with a coin that drops
 * through the slot. Decorative: it has no name for screen readers. The coin moves from 40 px up
 * and stops with `prefers-reduced-motion` (see `.piggy-art` in globals.css).
 */
export function PiggyBankArt({ size = 160, className }: PiggyBankArtProps) {
  const id = useId();
  const bodyFill = `${id}-body`;

  return (
    <svg
      viewBox="0 0 200 150"
      width={size}
      height={Math.round((size * 150) / 200)}
      aria-hidden="true"
      className={cn("shrink-0", size >= 40 && "piggy-art", className)}
    >
      <defs>
        <linearGradient id={bodyFill} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFBDD0" />
          <stop offset="1" stopColor="#FF8FB0" />
        </linearGradient>
      </defs>
      <ellipse data-part="shadow" cx="100" cy="144" rx="62" ry="5" fill={INK} opacity="0.12" />
      {/* tail */}
      <path d="M34 92 Q14 84 22 68 Q28 58 38 66" fill="none" stroke="#FF8FB0" strokeWidth="6" strokeLinecap="round" />
      {/* legs */}
      <rect x="58" y="112" width="22" height="30" rx="9" fill={SNOUT} />
      <rect x="120" y="112" width="22" height="30" rx="9" fill={SNOUT} />
      {/* body */}
      <ellipse data-part="body" cx="100" cy="86" rx="72" ry="54" fill={`url(#${bodyFill})`} />
      {/* ear */}
      <path d="M126 40 C128 20 146 18 152 30 C146 34 138 38 134 46 Z" fill="#FF8FB0" />
      <path d="M131 38 C132 28 140 26 144 31 C140 33 136 36 134 41 Z" fill={SNOUT} opacity="0.7" />
      {/* face */}
      <circle cx="148" cy="70" r="5" fill={INK} />
      <circle cx="149.8" cy="68.2" r="1.7" fill="#fff" />
      <ellipse cx="136" cy="88" rx="8" ry="6" fill={CHEEK} opacity="0.4" />
      <ellipse cx="172" cy="88" rx="17" ry="13" fill={SNOUT} />
      <ellipse cx="166" cy="88" rx="2.8" ry="4.2" fill={NOSTRIL} />
      <ellipse cx="178" cy="88" rx="2.8" ry="4.2" fill={NOSTRIL} />
      {/* coin slot */}
      <rect x="82" y="36" width="40" height="8" rx="4" fill={INK} />
      {/* coin: drops into the slot */}
      <g data-part="coin">
        <circle cx="102" cy="16" r="13" fill={COIN} stroke={INK} strokeWidth="2.5" />
        <circle cx="102" cy="16" r="8" fill="none" stroke={INK} strokeWidth="1.8" opacity="0.5" />
      </g>
    </svg>
  );
}
