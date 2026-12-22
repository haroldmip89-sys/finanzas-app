/** The colours an account can have, as keys of a fixed palette (tokens in globals.css). */
export const ACCOUNT_COLOR_KEYS = ["violet", "blue", "teal", "green", "amber", "orange", "red", "pink"] as const;

export type AccountColorKey = (typeof ACCOUNT_COLOR_KEYS)[number];

/** Violet is the colour of the brand and the one every account starts with. */
export const DEFAULT_ACCOUNT_COLOR: AccountColorKey = "violet";

export function isAccountColor(value: string): value is AccountColorKey {
  return (ACCOUNT_COLOR_KEYS as readonly string[]).includes(value);
}
