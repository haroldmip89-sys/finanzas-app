export const SITE_NAME = "Yupi";
/** How the brand is written on screen (logo and sign-in titles). */
export const BRAND_NAME = `${SITE_NAME}!`;
export const SITE_DESCRIPTION =
  "Controla tus ingresos, gastos y presupuestos en soles (PEN) y sabe cuánto dinero puedes gastar de verdad.";
export const SITE_URL = 
  process.env.NEXT_PUBLIC_APP_URL ||
  (process.env.NODE_ENV === "production" ? "https://yupi-app-eight.vercel.app" : "http://localhost:3000");
/** Public contact email for the legal pages (data requests). Empty when it is not set. */
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() ?? "";
