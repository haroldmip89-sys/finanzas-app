export type LegalSection = {
  id: string;
  title: string;
  paragraphs: string[];
  /** Adds the contact line (with the email, when there is one) at the end of the section. */
  withContact?: boolean;
};

export type LegalDocument = {
  title: string;
  intro: string;
  sections: LegalSection[];
};

/** Date shown at the top of both pages; change it whenever the texts change. */
export const LEGAL_UPDATED = "7 de diciembre de 2026";

export const LEGAL_TEXTS = {
  updatedPrefix: "Última actualización:",
  backHome: "Volver al inicio",
  contactWithEmail: "Escríbenos a",
  contactWithoutEmail: "Escríbenos por el contacto del sitio.",
  privacyLink: "Política de privacidad",
  termsLink: "Condiciones del servicio",
  otherPrefix: "También puedes leer nuestra",
  footerNavLabel: "Información legal",
} as const;

export const PRIVACY: LegalDocument = {
  title: "Política de privacidad",
  intro: "En Yupi! tus cifras son tuyas. Aquí te explicamos, con honestidad, qué datos usamos, para qué y quién podría verlos.",
  sections: [
    {
      id: "datos",
      title: "Qué datos usamos",
      paragraphs: [
        "Tu nombre y tu correo, que guarda nuestro servicio de inicio de sesión (Clerk) cuando entras con tu correo o con Google.",
        "Lo que registras en Yupi!: cuentas, categorías, movimientos, presupuestos, metas y compras evitadas. Se guarda en una base de datos ligada a un identificador tuyo, sin tu correo.",
      ],
    },
    {
      id: "quien-ve",
      title: "Quién puede ver tus datos",
      paragraphs: [
        "Tus registros se guardan en una base de datos que administra quien mantiene Yupi!. Eso significa que, técnicamente, el administrador podría acceder a ellos: Yupi! no los cifra de punta a punta, porque la app necesita leerlos para calcular tus saldos, presupuestos y gráficos.",
        "El administrador se compromete a no mirar tus datos ni tus importes, salvo que tú le pidas ayuda con un problema.",
        "El código de Yupi! es público: puedes revisar en github.com/haroldmip89-sys/finanzas-app qué hace la app con tus datos.",
      ],
    },
    {
      id: "uso",
      title: "Para qué los usamos",
      paragraphs: [
        "Solo para mostrarte tus propias cifras y hacer que la app funcione. No vendemos tus datos, no los compartimos con terceros para publicidad y Yupi! no muestra anuncios.",
      ],
    },
    {
      id: "terceros",
      title: "Con quién se procesan",
      paragraphs: [
        "Clerk (identidad e inicio de sesión), Neon (base de datos) y Vercel (alojamiento de la app). Ellos procesan los datos únicamente para que Yupi! funcione.",
      ],
    },
    {
      id: "google",
      title: "Inicio de sesión con Google",
      paragraphs: [
        "Si eliges entrar con Google, Yupi! recibe solo tu nombre, tu correo y tu foto de perfil. No accedemos a tu Gmail, a tus contactos ni a ningún otro dato de tu cuenta de Google.",
      ],
    },
    {
      id: "dispositivo",
      title: "Qué se guarda en tu dispositivo",
      paragraphs: [
        "Una cookie de sesión necesaria para mantenerte conectado y tus preferencias (tema claro u oscuro, ocultar saldo y avance de la guía) en el almacenamiento del navegador. No usamos cookies de publicidad ni de seguimiento.",
      ],
    },
    {
      id: "derechos",
      title: "Tus derechos y cómo borrar tu cuenta",
      paragraphs: [
        "Puedes borrar tu cuenta tú mismo desde Ajustes → Eliminar mi cuenta: se borra todo lo que registraste y tu acceso, y no se puede deshacer. Después puedes crear una cuenta nueva con el mismo correo o con Google. También puedes pedir ver o corregir tus datos. Copias técnicas internas de nuestros proveedores pueden conservarse durante un tiempo limitado.",
      ],
      withContact: true,
    },
    {
      id: "cambios",
      title: "Cambios a esta política",
      paragraphs: ["Si cambiamos algo importante, actualizaremos la fecha de arriba."],
    },
  ],
};

export const TERMS: LegalDocument = {
  title: "Condiciones del servicio",
  intro: "Al usar Yupi! aceptas estas condiciones. Son pocas y están escritas para que se entiendan.",
  sections: [
    {
      id: "que-es",
      title: "Qué es Yupi!",
      paragraphs: [
        "Yupi! es una herramienta personal para llevar tus ingresos, gastos y presupuestos en soles (PEN) y saber cuánto dinero puedes gastar.",
      ],
    },
    {
      id: "no-es",
      title: "Lo que Yupi! no es",
      paragraphs: [
        "Yupi! no da asesoría financiera, legal, contable ni de inversión. Las decisiones sobre tu dinero son tuyas.",
      ],
    },
    {
      id: "cuenta",
      title: "Tu cuenta y lo que registras",
      paragraphs: [
        "Eres responsable de la información que registras y de cuidar el acceso a tu cuenta. Tus datos son tuyos: no los vendemos ni los compartimos. Quién podría verlos técnicamente está explicado, con honestidad, en la política de privacidad.",
      ],
    },
    {
      id: "cifras",
      title: "Cifras orientativas",
      paragraphs: [
        "Los cálculos de Yupi! dependen de lo que tú registras. El dinero disponible es una estimación y puede no coincidir con tu banco: puedes calibrar tus saldos cuando quieras.",
      ],
    },
    {
      id: "servicio",
      title: "Cambios y disponibilidad del servicio",
      paragraphs: [
        "Yupi! puede cambiar, mejorar o interrumpirse por mantenimiento o por causas fuera de nuestro control. Hacemos lo posible por cuidar tus datos, pero el servicio se ofrece tal como está.",
      ],
    },
    {
      id: "uso-indebido",
      title: "Uso indebido",
      paragraphs: [
        "No puedes usar Yupi! para actividades ilegales ni intentar dañar o vulnerar el servicio. Podemos cerrar cuentas que lo hagan.",
      ],
    },
    {
      id: "ley",
      title: "Ley aplicable",
      paragraphs: ["Estas condiciones se rigen por las leyes de Perú."],
    },
    {
      id: "contacto",
      title: "Contacto",
      paragraphs: ["Si tienes dudas sobre estas condiciones:"],
      withContact: true,
    },
  ],
};
