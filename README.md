# Yupi!

Aplicación web de finanzas personales en **soles (PEN)**: controla tus ingresos, gastos y presupuestos, evita las compras impulsivas y sabe cuánto puedes gastar de verdad. Se instala como app desde el navegador (PWA). Repositorio: `finanzas-app`.

El producto, el alcance y el estado de cada parte están en **[`docs/BRIEF.md`](docs/BRIEF.md)**. Las reglas de código, en **[`docs/SETUP.md`](docs/SETUP.md)** y **[`docs/refactor-nextjs-neon.md`](docs/refactor-nextjs-neon.md)**.

## Qué hace

- Cuentas y tarjetas con saldo calculado, calibración, transferencias y resumen del día.
- Transacciones por categoría, presupuestos mensuales y **dinero disponible** (estimado).
- Compras evitadas, compra consciente (pausa opcional), resumen semanal y metas de ahorro.
- Guía de primeros pasos, tema oscuro y claro, y app instalable.

## Stack

| Área | Tecnología |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack) + React 19 + TypeScript estricto |
| Estilos y UI | Tailwind CSS v4 + shadcn/ui (`base-nova`, sobre Base UI) + lucide-react |
| Auth | Clerk (`@clerk/nextjs`), pantallas en español |
| Base de datos | Neon (Postgres serverless) + Drizzle ORM |
| Datos en cliente | TanStack Query v5 y Server Actions |
| Validación y formularios | Zod v4 + react-hook-form |
| Pruebas | Vitest + React Testing Library (PGlite para la base, con las migraciones reales) |
| Despliegue | Vercel (solo `main`), CI en GitHub Actions |

## Inicio rápido

Requisitos: Node.js 24 y un archivo `.env.local` con las variables de `.env.example` (claves de Clerk y `DATABASE_URL` de Neon).

```bash
npm install
npm run db:migrate
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

## Scripts

| Comando | Descripción |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción (incluye el chequeo de TypeScript) |
| `npm run lint` | ESLint |
| `npm run test` | Pruebas con Vitest (una pasada) |
| `npm run db:generate` | Genera una migración a partir del esquema de `src/db/schema` |
| `npm run db:migrate` | Aplica las migraciones a la base de `DATABASE_URL` (**la de producción es la misma**: solo con confirmación) |
| `npx shadcn@latest add <componente>` | Agrega un componente de shadcn/ui |

Antes de cada `push`: `npm run lint`, `npm run test` y `npm run build` en verde.

## Estructura

```
src/
  app/              -> rutas (solo routing)
  modules/<dominio> -> componentes, hooks, services, schemas y constantes de cada dominio
  components/       -> ui/ (shadcn) y shared/ (piezas usadas por varios módulos)
  db/               -> cliente, esquema (una tabla por archivo) y datos de prueba
  hooks/ lib/       -> utilidades transversales (dinero, fechas, errores, rutas)
drizzle/            -> migraciones versionadas
docs/               -> BRIEF, specs, arquitectura, despliegue y diseño
```

## Cómo se trabaja

Desarrollo guiado por specs ligero: cada cambio con una spec en `docs/specs/` (borrador → aprobación → implementación → lint, pruebas y build → "hecha"). Las migraciones son aditivas y se aplican a Neon solo con confirmación. Detalles en `CLAUDE.md` (guía para Claude Code) y en `docs/DEPLOY.md` (despliegue, Clerk, CI y pruebas de humo).

La marca (letras, mascota, paleta y voz) está en `docs/design/yupi-brand.md`.
