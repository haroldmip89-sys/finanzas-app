/** Colours of the Yupi brand (mascot and lettering). Canvas effects cannot read CSS tokens, so they live here. */
export const BRAND_COLORS = {
  violet: "#8B5CF6",
  pink: "#FF8FB0",
  orange: "#FDA43E",
  green: "#34D399",
  sky: "#38BDF8",
} as const;

export const CONFETTI_COLORS = [
  BRAND_COLORS.violet,
  BRAND_COLORS.pink,
  BRAND_COLORS.orange,
  BRAND_COLORS.green,
  BRAND_COLORS.sky,
];
