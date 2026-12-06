# Metas de ahorro simples

Estado: hecha (falta aplicar la migración 0007 y tu revisión con sesión)

## Objetivo

Permitir fijar una **meta** ("Vacaciones S/ 1,500", "Fondo para impuestos", "Reponer inventario"), ir sumando **aportes** y ver el avance con una barra. Sirve a quien cobra un sueldo fijo y a quien tiene un negocio con ingresos variables, sin pedirle a nadie un plan rígido.

Las metas viven en el destino **Ahorros** del menú (antes "Cuentas"), como una segunda pestaña: **Cuentas | Metas**, con el mismo estilo que Transacciones | Transferencias en Movimientos.

Es una función **simple**: las metas complejas (varias cuentas por meta, reglas automáticas, intereses, préstamos) siguen fuera del MVP (BRIEF §12).

Referencias: specs 018d (destino "Ahorros"), 010a (compras evitadas: mismo estilo de registro fuera de las finanzas), 009a (dinero disponible), `docs/BRIEF.md §12`.

## Decisiones (con mi recomendación)

1. **Una meta es un registro aparte, como las compras evitadas:** los aportes **no crean transacciones, no mueven saldos y no cambian el dinero disponible ni los presupuestos**. Texto fijo en pantalla: "Las metas no mueven tu dinero: anota aquí lo que vas apartando". Es lo más simple y no rompe ninguna fórmula. La alternativa (que un aporte sea una transferencia a una cuenta vinculada a la meta) queda como mejora posterior si se necesita.
2. **Datos de la meta:** nombre (obligatorio, hasta 60 caracteres), monto objetivo (obligatorio, mayor que 0), **fecha objetivo opcional** y nota opcional (hasta 120 caracteres).
3. **Aportes:** importe positivo, fecha (hoy por defecto, no futura) y nota opcional. Se pueden **editar y eliminar**. También se permite un **retiro** (importe que resta) para cuando usas parte del dinero de la meta; el avance nunca baja de 0.
4. **Estados:** `activa`, `lograda` y `archivada`. Una meta pasa a **lograda** sola cuando el avance alcanza el objetivo; si luego un retiro lo baja, vuelve a `activa`. Archivar la oculta de la lista principal sin borrar su historial (regla B3). Una meta sin aportes se puede eliminar; con aportes solo se archiva.
5. **Ritmo sugerido:** con fecha objetivo se muestra "Te faltan S/ X; para llegar a tiempo, aporta unos S/ Y al mes" (cálculo por meses restantes, mínimo un mes). Sin fecha se muestra "Llevas S/ X este mes" y "a este ritmo..." **no se estima**: el ingreso del negocio es variable y una proyección sería engañosa. Si la fecha ya pasó y no se logró, se dice con calma ("Pasó tu fecha; puedes moverla o seguir aportando"), sin alarmas.
6. **Flujo para un asalariado:** crea la meta con monto y fecha ("Vacaciones, S/ 1,500, para junio"), la app sugiere el aporte mensual y la persona registra "Aportar S/ 150" el día que cobra.
7. **Flujo para un negocio:** crea metas sin fecha ("Fondo para impuestos", "Reponer inventario") y registra aportes cuando entra una venta o un buen mes, con importe libre; ve el avance y el total aportado del mes, sin ritmo prometido.
8. **Tono:** neutro y motivador, sin culpa y sin "te atrasaste". El confetti al lograr una meta se añade en la spec 018c (celebraciones); aquí solo un mensaje de logro.
9. **Dinero oculto:** los montos de las metas respetan el ojo de ocultar saldo (preferencia compartida por dispositivo).

## Alcance

- Incluye:
  - Tablas `goals` y `goal_contributions` con la **migración 0007** (aditiva), `user_id` obligatorio, índice por (`user_id`, fecha) en aportes, `ON DELETE RESTRICT` desde aportes hacia la meta, enums de estado, CHECK de importes (meta mayor que 0, aporte distinto de 0), nota de hasta 120 caracteres y clave compuesta de propiedad.
  - Servicio `createGoalsService(db)` con instancia por defecto: crear, editar, archivar y desarchivar, eliminar (solo sin aportes), listar con avance y ritmo sugerido, agregar, editar y eliminar aportes, y recalcular el estado dentro de `db.transaction`.
  - Acciones finas con Zod y `requireUserId()` primero; hooks con TanStack Query (claves centralizadas) y componentes que solo renderizan.
  - Pestaña **Metas** en Ahorros (ruta `/goals`, con `metadata`, `loading.tsx`, `error.tsx`, `robots` y enlace en la navegación); franja **Cuentas | Metas** (se generaliza `MovementsTabs`, regla D9).
  - Lista de metas con tarjetas (nombre, barra de avance con `ProgressBar`, "S/ X de S/ Y", fecha objetivo, ritmo sugerido), botón "Aportar" en hoja inferior, detalle con historial de aportes, editar, archivar y eliminar con confirmación.
  - Estado vacío ("Aún no tienes metas") y resumen superior (metas activas y total aportado).
  - Tarjeta "Metas" en Inicio con las dos o tres metas más cercanas a lograrse (enlace a la pestaña). **Opcional**: se decide al implementar si cabe sin recargar Inicio.
- No incluye:
  - Que los aportes muevan dinero, creen transferencias o cambien saldos, dinero disponible o presupuestos.
  - Varias monedas, intereses, aportes automáticos o recurrentes, metas compartidas, notificaciones.
  - Confetti y mascota (spec 018c).

## Reglas

- Importes en céntimos enteros (`penToCents`), formato `formatPen`; fechas `YYYY-MM-DD` en America/Lima con `now` inyectable; ajustar el aporte mensual con una función pura.
- `userId` solo de Clerk; el servicio filtra siempre por `userId` y responde `NOT_FOUND` ante ids de otro usuario (regla A3). Las escrituras de varios pasos van en `db.transaction` (regla A4).
- Errores de negocio con `AppError` y mensajes en español; sin SQL ni valores del usuario en logs (`safe-log`).
- Textos y límites en `constants/` (reglas E6 y F5); colores con tokens; el estado también va en texto, no solo en color.
- Accesibilidad: la barra de avance con `role="progressbar"` y valores; objetivos táctiles de 44 px.
- La acción nueva entra en el test de protección de acciones.

## Archivos (previstos)

- `src/db/schema/goals.table.ts`, `goal-contributions.table.ts`, `enums.ts`, `index.ts`; `drizzle/0007_*.sql` (se aplica a Neon **solo con tu OK**).
- `src/modules/goals/`: `schemas/`, `types/`, `constants/`, `goals-math.ts`, `services/goals.service.ts`, `actions/goals.actions.ts`, `hooks/` (`use-goals`, `use-goals-mutations`, `use-goal-form`, `use-contribution-form`, `use-goals-manager`), `components/` (`goals-page`, `goal-card`, `goal-form-dialog`, `contribution-form-dialog`, `goal-detail-dialog`, `goals-summary`).
- `src/app/(app)/goals/{page,loading,error}.tsx`, `src/app/robots.ts`, `src/lib/query-keys.ts`.
- `src/modules/shell/components/` (franja de pestañas generalizada, usada por Movimientos y por Ahorros), `src/modules/shell/nav-items.ts` (`matches` de `/goals` en Ahorros).
- `src/modules/dashboard/components/dashboard-page.tsx` (tarjeta, si se incluye).
- `docs/BRIEF.md` (§12: las metas simples dejan de estar fuera del MVP; las complejas siguen fuera).

## Criterios de aceptación

- AC1: se puede crear una meta con nombre y monto; fecha y nota son opcionales; no se aceptan monto ≤ 0 ni nombre vacío.
- AC2: registrar aportes y retiros actualiza el avance; el avance nunca baja de 0 ni se muestra más de 100 % en la barra.
- AC3: al alcanzar el objetivo la meta pasa a `lograda`; un retiro que lo baje la devuelve a `activa`.
- AC4: con fecha objetivo se muestra el aporte mensual sugerido; sin fecha no se muestra ritmo ni proyección.
- AC5: crear, editar o borrar metas y aportes **no cambia** saldos, transacciones, presupuestos ni dinero disponible.
- AC6: una meta con aportes no se puede eliminar, solo archivar; una sin aportes se elimina con confirmación.
- AC7: la franja Cuentas | Metas funciona con teclado y `aria-current`, y el destino "Ahorros" queda activo en ambas.
- AC8: un usuario no ve ni modifica metas ni aportes de otro usuario.
- AC9: los montos se ocultan con el ojo de ocultar saldo; se ve bien a 360, 768 y 1280 px, en claro y oscuro, sin scroll horizontal; estados de carga, error con "Reintentar" y vacío.
- AC10: `npm run lint`, `npm run test` y `npm run build` pasan; el test de protección de acciones incluye las acciones nuevas.

## Tests requeridos

- Matemática: avance y porcentaje, límite en 0 y 100 %, aporte mensual sugerido (meses restantes, mínimo uno, fecha pasada), estado lograda y regreso a activa.
- Servicio con PGlite y migraciones reales: crear, editar, aportes y retiros, cambio automático de estado, eliminar con y sin aportes, archivar, aislamiento por `userId`, ids de otro usuario, transacción atómica al recalcular.
- Acciones: validación Zod (monto, fecha futura, nota larga) y rechazo sin sesión.
- Componentes: lista con y sin metas, tarjeta con ritmo y sin él, formulario de aporte y de retiro, detalle con historial, confirmaciones, ocultar saldo, franja de pestañas.
- Prueba en vivo en Neon con usuario temporal (datos borrados después).

## Orden de implementación

1. Esquema, migración 0007 y matemática con sus tests.
2. Servicio y acciones con tests (PGlite) y prueba en vivo (la migración se aplica con tu OK).
3. Hooks y componentes de la lista, el formulario y los aportes.
4. Franja Cuentas | Metas y ruta `/goals`.
5. Tarjeta en Inicio (si se incluye), lint, tests, build y verificación visual.

## Decisiones tomadas al aprobar (recomendaciones aceptadas)

1. El aporte es solo un registro (no mueve dinero).
2. La tarjeta de Metas en Inicio queda para después.
3. Sin icono ni color por meta.

Esta spec no se implementa hasta que se apruebe.

## Notas de implementación

- Tablas `goals` y `goal_contributions` (migración `0007_tan_gargoyle.sql`, aditiva; propiedad por clave compuesta `(goal_id, user_id)`; `ON DELETE RESTRICT`). **Pendiente de aplicar a Neon con tu OK.**
- El estado `activa` o `lograda` se recalcula en el servicio dentro de `db.transaction` tras cada aporte, retiro, edición o borrado; `archivada` es manual. Un retiro mayor que lo aportado se rechaza; también quitar o editar un movimiento que dejaría el avance por debajo de 0.
- La fecha objetivo no puede ser pasada al crear; al editar se acepta la que ya tenía la meta aunque haya pasado.
- `/accounts` y `/goals` están en el grupo de rutas `(savings)` con la franja Cuentas | Metas (`SectionTabs` compartido con Movimientos). El destino "Ahorros" queda activo en ambas.
- Se añadió `children` a `DetailDialog` para el historial y `daysBetween` a `src/lib/dates.ts`.
- La tarjeta de Metas en Inicio queda para después (decisión al aprobar).
