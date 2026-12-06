import { esMX } from "@clerk/localizations";

import { BRAND_NAME } from "@/lib/site";

/** Clerk fills this in with the application name it has in its dashboard ("finanzas-app"). */
const APPLICATION_NAME_TOKEN = "{{applicationName}}";

/** Replaces the token in every string of the localization, however deep it is. */
export function brandLocalization<T>(value: T, brand: string = BRAND_NAME): T {
  if (typeof value === "string") {
    return value.split(APPLICATION_NAME_TOKEN).join(brand) as T;
  }
  if (Array.isArray(value)) {
    return value.map((item) => brandLocalization(item, brand)) as T;
  }
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, brandLocalization(item, brand)]),
    ) as T;
  }
  return value;
}

/**
 * Clerk's screens in Spanish, naming the app "Yupi!" instead of the name set
 * in the Clerk dashboard (so the sign-in and sign-up titles say "Yupi!").
 */
export const clerkLocalization = brandLocalization(esMX);
