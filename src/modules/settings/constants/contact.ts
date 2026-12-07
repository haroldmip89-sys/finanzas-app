export const CONTACT_TEXTS = {
  title: "Contacto",
  description: "¿Dudas o sugerencias sobre Yupi!? Escríbeme.",
} as const;

export type ContactChannel = "email" | "phone" | "linkedin" | "github";

export type ContactEntry = {
  channel: ContactChannel;
  label: string;
  /** What the person sees (the address, the number or the profile). */
  value: string;
  href: string;
  /** External profiles open in a new tab. */
  external: boolean;
};

export const CONTACT_ENTRIES: readonly ContactEntry[] = [
  {
    channel: "email",
    label: "Correo",
    value: "haroldmip89@gmail.com",
    href: "mailto:haroldmip89@gmail.com",
    external: false,
  },
  {
    channel: "phone",
    label: "Teléfono",
    value: "+51 949 034 651",
    href: "tel:+51949034651",
    external: false,
  },
  {
    channel: "linkedin",
    label: "LinkedIn",
    value: "harold-inga",
    href: "https://www.linkedin.com/in/harold-inga",
    external: true,
  },
  {
    channel: "github",
    label: "GitHub",
    value: "haroldmip89-sys",
    href: "https://github.com/haroldmip89-sys",
    external: true,
  },
];
