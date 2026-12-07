# System design — Finanzas App

Documento de arquitectura. Se cita como `system-design.md §N`. Cualquier cambio de entidades, módulos o propiedad de datos requiere spec aprobada y actualizar este documento.

## 1. Visión y principios

Ver `docs/BRIEF.md`. Principios: multiusuario por diseño, dinero en enteros (céntimos de PEN), validación en el borde, una sola fuente de verdad por dato.

## 2. Entidades

Todas las tablas llevan `id` (uuid, default `gen_random_uuid()`), `user_id` (text, id de Clerk), `created_at` y `updated_at` (`timestamptz`).

### accounts
| Campo | Tipo | Notas |
|---|---|---|
| `name` | text | único por usuario (`user_id`, `name`) |
| `type` | enum | `cash`, `bank`, `card`, `wallet` |
| `initial_balance_cents` | bigint | puede ser negativo (tarjeta) |
| `archived_at` | timestamptz null | archivar en vez de borrar si tiene transacciones |

### categories
| Campo | Tipo | Notas |
|---|---|---|
| `name` | text | único por (`user_id`, `kind`, `name`) |
| `kind` | enum | `income`, `expense` |
| `icon`, `color` | text null | presentación |
| `archived_at` | timestamptz null | |
| `system_key` | text null | solo categorías creadas por la app (`adjustment_income`, `adjustment_expense`); ocultas al usuario, no editables ni usables en transacciones normales; única por (`user_id`, `system_key`) |

### transactions
| Campo | Tipo | Notas |
|---|---|---|
| `account_id` | uuid FK → accounts | `ON DELETE RESTRICT` |
| `category_id` | uuid FK → categories | `ON DELETE RESTRICT` |
| `type` | enum | `income`, `expense`; debe coincidir con `categories.kind` |
| `amount_cents` | bigint | `CHECK (amount_cents > 0)`; el signo lo da `type` |
| `date` | date | día local en `America/Lima` |
| `note` | text null | máx. 280 caracteres |

Índices: `(user_id, date desc)`, `(user_id, account_id)`, `(user_id, category_id)`.

### budgets
| Campo | Tipo | Notas |
|---|---|---|
| `category_id` | uuid FK → categories | solo categorías `expense` |
| `month` | date | primer día del mes |
| `amount_cents` | bigint | `CHECK (amount_cents > 0)` |

Único: (`user_id`, `category_id`, `month`).

### avoided_purchases
Compras que el usuario decidió no hacer o posponer (spec 010a). **No** son movimientos financieros: no tocan saldos, presupuestos ni dinero disponible.

| Campo | Tipo | Notas |
|---|---|---|
| `amount_cents` | bigint | `CHECK (amount_cents > 0)`; lo que habría costado |
| `date` | date | día local en `America/Lima` |
| `category_id` | uuid null | solo categorías de gasto propias (FK compuesta) |
| `reason` | enum null | `not_needed`, `out_of_budget`, `can_wait`, `other` |
| `status` | enum | `avoided` (suma en los totales) o `postponed` |
| `remind_at` | timestamptz null | solo para pospuestas (compra consciente) |

### goals y goal_contributions
Metas de ahorro simples (spec 019). Solo un registro: sus aportes no mueven saldos.

| Tabla | Campos principales | Notas |
|---|---|---|
| `goals` | `name` (1 a 60), `target_cents` (> 0), `target_date` null, `note` null, `status` | `status`: `active`, `achieved` (se recalcula con el avance) o `archived` (manual); único (`id`, `user_id`) |
| `goal_contributions` | `goal_id`, `amount_cents` (≠ 0, negativo = retiro), `date`, `note` null | FK compuesta (`goal_id`, `user_id`) con `ON DELETE RESTRICT`: una meta con aportes se archiva, no se borra |

### user_settings
Una fila por usuario, creada al guardar por primera vez: umbral y pausa de la compra consciente (spec 010c). Sin fila se usan los valores por defecto.

### entry_batches
Claves de idempotencia del "resumen del día" (spec 018b): (`user_id`, `idempotency_key`) se inserta en la misma transacción que los movimientos, así un reintento no los duplica.

### transfers
Mueve dinero entre dos cuentas del mismo usuario. No es ingreso ni gasto: no tiene categoría y no entra en los totales de ingresos, gastos ni presupuestos.

| Campo | Tipo | Notas |
|---|---|---|
| `from_account_id` | uuid FK → accounts | `ON DELETE RESTRICT` |
| `to_account_id` | uuid FK → accounts | `ON DELETE RESTRICT` |
| `amount_cents` | bigint | `CHECK (amount_cents > 0)` |
| `date` | date | día local en `America/Lima` |
| `note` | text null | máx. 280 caracteres |

Restricciones: `CHECK (from_account_id <> to_account_id)`; claves foráneas compuestas (`from_account_id`, `user_id`) y (`to_account_id`, `user_id`) hacia `accounts(id, user_id)`. Índices: (`user_id`, `date` desc), (`user_id`, `from_account_id`), (`user_id`, `to_account_id`).

### Cuentas líquidas y de crédito

La clasificación se deduce del tipo de cuenta, sin un campo propio: `cash`, `bank` y `wallet` son **líquidas** (dinero que se puede gastar); `card` es de **crédito** (deuda). El saldo negativo de una tarjeta es su deuda y se escribe en positivo en los formularios. Pagar una tarjeta es una transferencia desde una cuenta líquida. Las compras con tarjeta del mes son los gastos (sin ajustes de saldo) de cuentas tipo tarjeta.

Gastado de un presupuesto: suma de los gastos de su categoría durante el mes, en todas las cuentas (las tarjetas cuentan); no cuentan ingresos, transferencias ni ajustes de saldo. Solo hay presupuestos de categorías de gasto (lo impone la clave compuesta).

### Invariantes

1. Un recurso solo se lee o escribe si su `user_id` coincide con el del usuario autenticado; también la cuenta y la categoría referenciadas por una transacción.
2. Saldo de cuenta = `initial_balance_cents` + Σ ingresos − Σ gastos + Σ transferencias recibidas − Σ transferencias enviadas. Se calcula, no se almacena (los ajustes de saldo se incluyen por ser transacciones).
3. `transactions.type` = `categories.kind` de su categoría.
4. No se borra una cuenta con transacciones o transferencias, ni una categoría con transacciones: se archiva.
5. Un ajuste de saldo es una transacción cuya categoría es de sistema (`categories.system_key`): mueve el saldo de la cuenta pero no cuenta como ingreso ni gasto en totales, presupuestos ni análisis. No se edita; se puede eliminar.

## 3. Propiedad de datos

| Dato | Dueño |
|---|---|
| Identidad, sesión, email, perfil | Clerk (la app solo guarda `user_id`) |
| Cuentas, categorías, transacciones, transferencias, presupuestos, compras evitadas, metas, preferencias | Neon Postgres |
| Preferencia de ocultar el saldo, tarjeta "Empieza aquí" oculta | El dispositivo (`localStorage`); no va a la base |

No hay tabla `users` en el MVP; no se requieren webhooks de Clerk.

## 4. Módulos y dependencias permitidas

```
src/modules/
  accounts/          -> db
  categories/        -> db
  transactions/      -> accounts, categories, db
  transfers/         -> accounts, db
  budgets/           -> categories (guardia de categorías), db
  calibration/       -> accounts, categories (categoría de sistema), transactions (ajuste), db
  available-money/   -> accounts, budgets (solo lectura)
  dashboard/         -> transactions, budgets, accounts (solo lectura)
  avoided-purchases/ -> categories, db
  mindful-purchase/  -> user_settings, avoided-purchases
  daily-summary/     -> accounts, categories, transactions (guardado atómico), db
  weekly-summary/    -> transactions, avoided-purchases (solo lectura), dashboard (funciones de cálculo)
  goals/             -> db (sin relación con saldos)
  getting-started/   -> accounts, budgets, transactions (solo lectura)
  quick-add/         -> transactions, transfers, accounts, categories (composición de UI)
  settings/          -> enlaces y la instalación de la app (sin datos propios)
  shell/ landing/ auth/ -> composición de la interfaz (navegación, bienvenida, ingreso)
src/components/shared/ -> piezas de interfaz usadas por más de un módulo (tarjetas, globos de ayuda, mascota, letras)
src/db/          -> `client.ts` (Neon + Drizzle), `schema/*.table.ts` (una tabla por archivo) y `schema/enums.ts`; migraciones en `drizzle/`
src/lib/         -> utilidades (`money.ts` para formato PEN, `dates.ts`, `auth.ts` con `requireUserId()`)
```

Reglas: un módulo no importa de otro fuera de lo listado; los ciclos están prohibidos; `dashboard` nunca escribe.

## 5. Capa de datos y acceso

- Cliente: `@neondatabase/serverless` + `drizzle-orm` con el driver `neon-serverless` (Pool por WebSocket), que permite transacciones interactivas. Se crea de forma perezosa en `src/db/client.ts`; solo se usa en el servidor.
- Las invariantes 1 y 3 de §2 las impone la base con claves foráneas compuestas (`(account_id, user_id)`, `(category_id, user_id, type)`); los servicios las validan además para devolver errores claros. `transactions.type` y `categories.kind` comparten el enum `category_kind`, porque una FK compuesta exige columnas de tipo idéntico.
- Mutaciones y lecturas desde el servidor (server actions / route handlers). Cada función de servicio recibe `userId` explícito y lo aplica en todos los `where`.
- `requireUserId()` en `src/lib/auth.ts` llama a `await auth.protect()` de Clerk (redirige en páginas, 401 en server actions, 404 en route handlers) y devuelve el `userId`; es la única fuente de `userId`.
- Migraciones: `drizzle-kit generate` + `drizzle-kit migrate`; el esquema versionado vive en `drizzle/`.

## 6. Auth y permisos

- Clerk con `clerkMiddleware()` en `src/proxy.ts` (Next 16), sin reglas de ruta: solo expone la sesión a `auth()`. Rutas públicas: `/`, `/sign-in`, `/sign-up`. El resto exige sesión mediante `await auth.protect()` en cada página, route handler y server action (no se usa `createRouteMatcher`, deprecado).
- Un solo rol. El aislamiento es por `user_id` (ver §2, invariante 1), no por roles.
- Un layout nunca es la única defensa: cada página protegida llama a `auth.protect()` por sí misma.

## 7. Moneda y formato

- Solo PEN. Montos en céntimos; entrada de usuario `"12.50"` → `1250` mediante un único helper en `src/lib/money.ts` (con tests); nunca `parseFloat` disperso.
- Formato: `Intl.NumberFormat("es-PE", { style: "currency", currency: "PEN" })`.

## 8. Decisiones registradas

| # | Decisión | Motivo |
|---|---|---|
| D1 | Neon Postgres + Drizzle; sin Supabase | Una sola base, tipado, migraciones versionadas |
| D2 | Clerk guarda la identidad; la app solo usa `user_id` | Evita sincronizar usuarios en el MVP |
| D3 | Dinero en céntimos enteros | Evitar errores de punto flotante |
| D4 | Sin multimoneda en el MVP | Reducir alcance; el modelo permite añadirla |
| D6 | Las transferencias son una tabla aparte (`transfers`), no un tipo de transacción | No distorsionan ingresos, gastos ni presupuestos; sin categoría ficticia |
| D5 | Archivar en vez de borrar cuentas/categorías con historial | Integridad histórica |

## 9. Cambios de modelo previstos (no implementados)

Anotados desde `docs/BRIEF.md §10 y §11`; cada uno se decide en su spec y requiere migración nueva.

- **Ajustes de saldo (007):** forma de marcarlos para que no cuenten como ingresos ni gastos ni en presupuestos.
- **Tarjetas de crédito (007a):** `accounts.type = 'card'` es una cuenta de crédito, no dinero líquido; necesitará día de cierre, día de pago y límite opcional, y una tabla de compras en cuotas (`installment_plans`) con sus vencimientos.
- **Reservas y período de planificación (009a):** configuración del usuario para calcular el dinero disponible.
- **Compras evitadas (010a):** tabla propia, sin relación con `transactions` y sin efecto en saldos.

